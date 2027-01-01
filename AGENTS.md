# IchorCast releases

Publish IchorCast through `scripts/release-ichorcast.py` on the signing Mac. Never publish an ad-hoc DMG, upload an unsigned fallback, or bypass the checks with a direct release upload.

Build and test the trusted tag first. Prepare a flat staging directory containing the release payloads and `SHA256SUMS.txt` (one lowercase SHA-256, two spaces and a filename per line, excluding the manifest itself). Include `IchorCast-X.Y.Z-arm64.dmg` with the matching app version. Check the build provenance before signing. Keep notes outside that directory.

The Mac needs Xcode tools, Python 3, an unlocked Developer ID Application identity for this team, authenticated `asc` with notarization access, and `gh` with release access. Keep private keys in Keychain. Stop if any prerequisite is missing.

- Run `python3 scripts/release-ichorcast.py vX.Y.Z stage` for a rehearsal. The sibling `stage-signed` directory must not exist.
- For a new, pushed tag, run `python3 scripts/release-ichorcast.py vX.Y.Z stage --publish NOTES.md`. This signs the app and disk image, waits for Apple, staples the ticket, checks both with Gatekeeper, rebuilds the manifest and compares GitHub draft digests before publication. A failed upload may leave a draft. Inspect it before retrying.
- Download all published assets into a fresh directory and run `python3 scripts/release-ichorcast.py vX.Y.Z downloaded --verify-only`. The public verification workflow also runs on publication and edits. It detects direct uploads after publication only when a release event fires. GitHub users with write access can bypass the local publisher.
