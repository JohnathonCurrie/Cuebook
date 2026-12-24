using System.Diagnostics;
using System.Reflection;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Cuebook;

internal static class Program
{
#if DEBUG
    internal static readonly string Home = Path.Combine(Path.GetTempPath(),"Cuebook-check-"+Environment.ProcessId);
#else
    internal static readonly string Home = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Cuebook");
#endif
    internal static readonly string Launcher = Path.Combine(Home, "Cuebook.exe");
    internal static readonly string Data = Path.Combine(Home, "Data");
    internal static readonly Version Version = Assembly.GetExecutingAssembly().GetName().Version!;
    internal static string Current => Version.ToString(3);

    [STAThread]
    static void Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        try
        {
            Directory.CreateDirectory(Data);
            if (args.Length == 2 && args[0] == "--apply" && int.TryParse(args[1], out int pid))
            {
                try
                {
                    using var previous = Process.GetProcessById(pid);
                    if (!previous.WaitForExit(25000)) throw new IOException("Close Cuebook and try the update again.");
                }
                catch (ArgumentException) { }
                Install();
                return;
            }
            if (!string.Equals(Launcher, Environment.ProcessPath, StringComparison.OrdinalIgnoreCase) && !args.Contains("--dev"))
            {
                if (!File.Exists(Launcher) || Version.Parse(FileVersionInfo.GetVersionInfo(Launcher).FileVersion!) < Version)
                {
                    if (File.Exists(Launcher) && MessageBox.Show("Install Cuebook " + Current + " for this Windows account?", "Cuebook", MessageBoxButtons.YesNo) != DialogResult.Yes) return;
                    Install();
                }
                else Process.Start(Launcher);
                return;
            }
            // The isolated debug profile must never activate a running installed copy.
#if DEBUG
            using var mutex = new Mutex(true, @"Local\Cuebook.Test." + Environment.ProcessId, out bool first);
#else
            using var mutex = new Mutex(true, @"Local\Cuebook.Main", out bool first);
#endif
            if (!first)
            {
                foreach (var p in Process.GetProcessesByName("Cuebook"))
                    if (p.MainWindowHandle != IntPtr.Zero) { ShowWindowAsync(p.MainWindowHandle,9); SetForegroundWindow(p.MainWindowHandle); break; }
                return;
            }
            Application.Run(new MainWindow());
        }
        catch (Exception ex) { MessageBox.Show(ex.Message, "Cuebook", MessageBoxButtons.OK, MessageBoxIcon.Error); }
    }

    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr window);
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr window,int command);
    static void Install()
    {
        var staging = Launcher + ".new";
        File.Copy(Environment.ProcessPath!, staging, true);
        if (File.Exists(Launcher)) File.Replace(staging, Launcher, Launcher + ".previous");
        else File.Move(staging, Launcher);
        try { Process.Start(Launcher); }
        catch
        {
            if (File.Exists(Launcher + ".previous")) File.Move(Launcher + ".previous", Launcher, true);
            throw;
        }
        try
        {
            var shortcut=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs),"Cuebook.lnk");
            if(!File.Exists(shortcut))
            {
                dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell")!)!;
                dynamic link=shell.CreateShortcut(shortcut);
                link.TargetPath=Launcher;
                link.WorkingDirectory=Home;
                link.Save();
            }
        }
        catch (Exception) { /* A portable copy can still launch the installed app. */ }
    }
}

internal sealed class MainWindow : Form
{
    readonly WebView2 browser = new() { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(21,22,26) };
    readonly System.Windows.Forms.Timer repeat = new() { Interval = 4 * 60 * 60 * 1000 };
    static string DataFile(string key) => Path.Combine(Program.Data,key+".json");
    readonly Updater updater = new();
    bool busy, installing;
    const string Host = "https://cuebook.local/";
    public MainWindow()
    {
        Text = "Cuebook";
        Icon = Icon.ExtractAssociatedIcon(Environment.ProcessPath!);
        BackColor = browser.DefaultBackgroundColor;
        StartPosition = FormStartPosition.CenterScreen;
        MinimumSize = new Size(760, 550);
        Size = new Size(1320, 866);
        try
        {
            if (File.Exists(DataFile("window")))
            {
                var b = JsonSerializer.Deserialize<int[]>(File.ReadAllText(DataFile("window")))!;
                var saved = new Rectangle(b[0],b[1],b[2],b[3]);
                if (Screen.AllScreens.Any(s => Rectangle.Intersect(s.WorkingArea,saved).Width > 300 && s.WorkingArea.Contains(saved.Location)))
                { StartPosition = FormStartPosition.Manual; Bounds = saved; }
                if (b[4] == 1) WindowState = FormWindowState.Maximized;
            }
        }
        catch { /* Use default placement after display changes. */ }
        Controls.Add(browser);
        Shown += async (_,_) => await Init();
        repeat.Tick += async (_,_) => await Check();
        Activated += (_,_) => { if (browser.CoreWebView2 != null) CheckInbox(); };
        FormClosing += (_,e) =>
        {
            if (installing) { e.Cancel = true; return; }
            var b = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            try { Write("window",JsonSerializer.Serialize(new[]{b.X,b.Y,b.Width,b.Height,WindowState==FormWindowState.Maximized?1:0})); } catch { }
            repeat.Dispose();
        };
    }
    async Task Init()
    {
        try
        {
            var cache = Path.Combine(Program.Home,"ui",Program.Current);
            Directory.CreateDirectory(cache);
            var assembly = Assembly.GetExecutingAssembly();
            foreach (var key in assembly.GetManifestResourceNames().Where(n => n.StartsWith("ui/")))
            {
                using var src = assembly.GetManifestResourceStream(key)!;
                using var dest = File.Create(Path.Combine(cache,key[3..]));
                src.CopyTo(dest);
            }
            var env = await CoreWebView2Environment.CreateAsync(null,Path.Combine(Program.Home,"WebView"));
            await browser.EnsureCoreWebView2Async(env);
            var web = browser.CoreWebView2;
            web.SetVirtualHostNameToFolderMapping("cuebook.local",cache,CoreWebView2HostResourceAccessKind.Deny);
            web.Settings.IsStatusBarEnabled = false;
            web.Settings.IsZoomControlEnabled = false;
            web.Settings.AreBrowserAcceleratorKeysEnabled = false;
            web.Settings.IsPinchZoomEnabled = false;
            web.NewWindowRequested += (_,e) => e.Handled=true;
            web.NavigationStarting += (_,e) => e.Cancel=e.Uri!=Host+"index.html";
            web.WebMessageReceived += Receive;
            web.Navigate(Host+"index.html");
        }
        catch (Exception ex) { MessageBox.Show("Cuebook requires Microsoft Edge WebView2.\n"+ex.Message,"Cuebook"); Close(); }
    }
    static void Write(string key,string data)
    {
        string path=DataFile(key);
        File.WriteAllText(path+".tmp",data);
        if (File.Exists(path)) File.Replace(path+".tmp",path,path+".bak");
        else File.Move(path+".tmp",path);
    }
    static JsonElement? Read(string key)
    {
        string path=DataFile(key);
        if (!File.Exists(path)) return null;
        try { return JsonSerializer.Deserialize<JsonElement>(File.ReadAllText(path)); }
        catch (JsonException) when (File.Exists(path+".bak"))
        {
            File.Copy(path,path+".invalid",true);
            return JsonSerializer.Deserialize<JsonElement>(File.ReadAllText(path+".bak"));
        }
    }
    void Send(object obj)
    {
        if (!IsDisposed) browser.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(obj));
    }
    void CheckInbox()
    {
        if (!File.Exists(DataFile("suggestions"))) return;
        try { Send(new { type="inbox", entries=Read("suggestions") }); }
        catch { Send(new { type="error", text="Check the format of suggestions.json in your data folder." }); }
    }
    static void Open(string path) => Process.Start(new ProcessStartInfo(path){UseShellExecute=true});
    async void Receive(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (e.Source != Host+"index.html") return;
        try
        {
            var msg = JsonSerializer.Deserialize<JsonElement>(e.WebMessageAsJson);
            string Value() => msg.GetProperty("value").GetString()!;
            switch (msg.GetProperty("type").GetString())
            {
                case "ready":
                    Send(new { type="init",version=Program.Current,workspace=Read("workspace"),taste=Read("taste"),prefs=Read("preferences"),data=Program.Data });
                    CheckInbox(); repeat.Start();
#if DEBUG
                    if(Environment.GetCommandLineArgs().Contains("--test")) { await SelfTest(); break; }
#endif
                    await Check(); break;
                case "save":
                    var key = msg.GetProperty("key").GetString();
                    if(key is "workspace" or "taste" or "preferences") Write(key,msg.GetProperty("value").GetRawText());
                    break;
                case "copy": Clipboard.SetText(Value()); Send(new { type="copied" }); break;
                case "chat":
                    if (Uri.TryCreate(Value(),UriKind.Absolute,out var u) && u.Scheme=="codex" && u.Host=="threads" && (u.AbsolutePath=="/new" || Guid.TryParse(u.AbsolutePath.Trim('/'),out _))) Open(u.AbsoluteUri);
                    else throw new Exception("Paste a Codex chat link in Settings first.");
                    break;
                case "data": Open(Program.Data); break;
                case "licenses": Open(Path.Combine(Program.Home,"ui",Program.Current)); break;
                case "inbox": CheckInbox(); break;
                case "source":
                    if (Uri.TryCreate(Value(),UriKind.Absolute,out var link) && link.Scheme=="https" && link.Host is "suno.com" or "help.suno.com" or "www.reddit.com" or "college.berklee.edu") Open(link.AbsoluteUri);
                    break;
                case "check": await Check(); break;
                case "update":
                    if (busy || updater.Latest==null) break;
                    installing=busy=true;
                    try
                    {
                        Send(new { type="update", status="downloading" });
                        await updater.DownloadAndRun();
                        installing=false;
                        Close();
                    }
                    catch (Exception ex) { Send(new {type="update",status="failed",text=ex.Message}); }
                    finally { installing=busy=false; }
                    break;
            }
        }
        catch (Exception ex) { Send(new { type="error",text=ex.Message }); }
    }
#if DEBUG
    async Task SelfTest()
    {
        var web=browser.CoreWebView2;
        async Task Capture(string name)
        {
            await Task.Delay(450);
            using var file=File.Create("tests/"+name+".png");
            await web.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
        }
        var oldText=Clipboard.GetText();
        if (oldText.Length==0 && Clipboard.GetDataObject()?.GetFormats().Length>0)
            await web.ExecuteScriptAsync("window.skipClipboard=true");
        await Capture("landing");
        await web.ExecuteScriptAsync(File.ReadAllText("tests/flow.js")+".then(x=>window.testResult=x)");
        for(int i=0;i<30;i++)
        {
            await Task.Delay(150);
            var result=await web.ExecuteScriptAsync("window.testResult");
            if(result=="null") continue;
            File.WriteAllText("tests/results.log",result+"\nClipboard match: "+(Clipboard.GetText().Replace("\r","")=="[Call and response]\nTake me home\n(Take me home)"));
            break;
        }
        if(!string.IsNullOrEmpty(oldText) && Clipboard.GetText().StartsWith("[Call and response]")) Clipboard.SetText(oldText);
        await web.ExecuteScriptAsync("go('build');document.querySelector('#context').value='Blues rock';document.querySelector('#context').dispatchEvent(new Event('input',{bubbles:true}))");
        await Capture("builder");
        await web.ExecuteScriptAsync("go('taste')");
        await Capture("taste");
        Size=new Size(780,635);
        await web.ExecuteScriptAsync("go('lib')");
        await Capture("narrow");
        await web.ExecuteScriptAsync("prefs.scale=150;resize();settings()");
        await Capture("settings");
        Close();
    }
#endif
    async Task Check()
    {
        if (busy) return;
        busy=true;
        Send(new {type="update",status="checking"});
        try
        {
            await updater.Check();
            Send(new {type="update",status=updater.Latest==null?"current":"available",version=updater.Latest?.ToString(3)});
        }
        catch(Exception ex) { Send(new {type="update",status="failed",text=ex.Message}); }
        finally { busy=false; }
    }
}
