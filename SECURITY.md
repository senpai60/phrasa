# Security Policy

## Local Credentials & Privacy
- Pharasa stores user data locally inside the OS `userData` directory (`phrasaDB.json`).
- Gemini API keys are encrypted at rest using Electron's `safeStorage` (OS keychain) and are only decrypted inside the Electron main process.
- Decrypted keys must never be returned over IPC, logged to stdout, or committed to the repository.

## Reporting a Vulnerability
Please **do not** open a public GitHub issue for security vulnerabilities (such as IPC privilege escalation, secret leakage, or unsafe rendering).

Instead, report vulnerabilities privately to the repository maintainer via GitHub Security Advisories or private email, including:
1. Steps to reproduce the issue.
2. Affected file(s) or IPC channel(s).
3. Potential impact and suggested fix (if known).

## Supported Versions
Only the latest commit on the default branch is actively maintained.
