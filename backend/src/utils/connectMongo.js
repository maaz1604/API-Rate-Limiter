import mongoose from "mongoose";
import dns from "node:dns";
import { execFileSync } from "node:child_process";
import { isIPv4 } from "node:net";

export async function connectMongo() {
    const uri = process.env.MONGO_URI;
    try {
        return await mongoose.connect(uri);
    } catch (error) {
        // On Windows Node can default to localhost even with working adapter DNS.
        if (process.platform !== "win32" || error.code !== "ECONNREFUSED" ||
            error.syscall !== "querySrv" || !dns.getServers().every(ip => ip === "127.0.0.1" || ip === "::1")) {
            throw error;
        }

        const output = execFileSync("powershell.exe", [
            "-NoProfile", "-NonInteractive", "-Command",
            "Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway } | " +
            "ForEach-Object { (Get-DnsClientServerAddress -InterfaceIndex $_.InterfaceIndex -AddressFamily IPv4).ServerAddresses }"
        ], { encoding: "utf8", windowsHide: true, timeout: 15000 });
        const servers = output.trim().split(/\s+/).filter(isIPv4);
        if (!servers.length) throw error;

        dns.setServers(servers);
        return mongoose.connect(uri);
    }
}
