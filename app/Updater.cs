using System.Diagnostics;
using System.Security.Cryptography;
using System.Text.Json;

namespace Cuebook;

internal sealed class Updater
{
    const string Repo = "JohnathonCurrie/Cuebook";
    static readonly HttpClient Client = new() { Timeout=TimeSpan.FromMinutes(5) };
    string? url, digest;
    public Version? Latest {get; private set;}
    static Updater() => Client.DefaultRequestHeaders.UserAgent.ParseAdd("Cuebook/"+Program.Current);
    public async Task Check()
    {
        using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(20));
        var raw=await Client.GetStringAsync($"https://api.github.com/repos/{Repo}/releases/latest",timeout.Token);
        using var document=JsonDocument.Parse(raw);
        var release=document.RootElement;
        var tag=release.GetProperty("tag_name").GetString()!;
        var version=Version.Parse(tag.TrimStart('v'));
        if (version.Build<0 || version.Revision>=0) throw new InvalidDataException("Unrecognized release version");
        if (version<=new Version(Program.Current)) { Latest=null; return; }
        var asset=release.GetProperty("assets").EnumerateArray().First(a=>a.GetProperty("name").GetString()=="Cuebook.exe");
        var expected=$"https://github.com/{Repo}/releases/download/v{version}/Cuebook.exe";
        string? hash=asset.GetProperty("digest").GetString();
        if (asset.GetProperty("browser_download_url").GetString()!=expected || hash?.StartsWith("sha256:")!=true || hash.Length!=71)
            throw new InvalidDataException("The release is missing a verified Cuebook download.");
        digest=hash[7..];
        url=expected;
        Latest=version;
    }

    public async Task DownloadAndRun()
    {
        var path=Path.Combine(Program.Home,"Cuebook-update.exe");
        using var response=await Client.GetAsync(url,HttpCompletionOption.ResponseHeadersRead);
        response.EnsureSuccessStatusCode();
        using var timeout=new CancellationTokenSource(TimeSpan.FromMinutes(6));
        await using (var stream=File.Create(path+".part"))
            await response.Content.CopyToAsync(stream,timeout.Token);
        await using (var input=File.OpenRead(path+".part"))
        {
            var hash=Convert.ToHexString(await SHA256.HashDataAsync(input));
            if (!string.Equals(hash,digest,StringComparison.OrdinalIgnoreCase))
                throw new InvalidDataException("Checksum mismatch. Please retry the update.");
        }
        File.Move(path+".part",path,true);
        if (Version.Parse(FileVersionInfo.GetVersionInfo(path).FileVersion!).ToString(3)!=Latest?.ToString(3))
            throw new InvalidDataException("The download does not match the release version.");
        Process.Start(path,"--apply "+Environment.ProcessId);
    }
}
