# language: Python, file: make_mobileconfig.py
import sys, uuid, plistlib

def generate(server_url: str, out_path: str):
    profile = {
        "PayloadContent": [
            {
                "DNSSettings": {
                    "DNSProtocol": "HTTPS",
                    "ServerAddresses": ["1.1.1.1", "1.0.0.1"],
                    "ServerURL": server_url,
                },
                "PayloadDescription": "Custom Cloudflare Workers DoH AdBlock",
                "PayloadDisplayName": "Custom DoH AdBlock",
                "PayloadIdentifier": "com.lymx.dns.custom.doh",
                "PayloadType": "com.apple.dnsSettings.managed",
                "PayloadUUID": str(uuid.uuid4()).upper(),
                "PayloadVersion": 1,
            }
        ],
        "PayloadDescription": "Custom encrypted DoH profile for iOS",
        "PayloadDisplayName": "Custom iOS AdBlock DNS",
        "PayloadIdentifier": "com.lymx.dns.custom.profile",
        "PayloadRemovalDisallowed": False,
        "PayloadType": "Configuration",
        "PayloadUUID": str(uuid.uuid4()).upper(),
        "PayloadVersion": 1,
    }
    with open(out_path, "wb") as f:
        plistlib.dump(profile, f, fmt=plistlib.FMT_XML)
    print("Generated:", out_path)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python make_mobileconfig.py https://your-worker.workers.dev/dns-query [out.mobileconfig]")
        sys.exit(1)
    out = sys.argv[2] if len(sys.argv) > 2 else "custom_doh.mobileconfig"
    generate(sys.argv[1], out)
