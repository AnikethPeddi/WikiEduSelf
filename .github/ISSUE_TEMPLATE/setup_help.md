---
name: Setup & Development Help
about: Get help with installation, setup, or development environment issues
title: '[SETUP] '
labels: help wanted, setup
assignees: ''
---

## Setup Issue Description
A clear and concise description of the setup or development issue you're experiencing.

## Environment Information
Please provide details about your development environment:

### Operating System
- [ ] Windows 10/11
- [ ] macOS (version: _______)
- [ ] Linux (distribution: _______)
- [ ] Other: ___________

### Node.js & Package Manager
- **Node.js version**: (run `node --version`)
- **npm version**: (run `npm --version`)
- **Package manager used**: 
  - [ ] npm
  - [ ] yarn
  - [ ] pnpm
  - [ ] Other: ___________

### Development Tools
- **Code Editor/IDE**: 
- **Terminal/Shell**: 
- **Git version**: (run `git --version`)

## Steps You've Tried
Please list the steps you've already attempted:

1. Step 1
2. Step 2
3. Step 3

## Error Messages
If you're seeing any error messages, please paste them here:

```
Paste error messages here
```

## Expected Behavior
What did you expect to happen?

## Actual Behavior
What actually happened instead?

## Installation Method
How did you try to install/setup the project?

- [ ] Cloned from GitHub and ran `npm install`
- [ ] Downloaded ZIP file
- [ ] Forked repository
- [ ] Other: ___________

## Specific Commands Run
Please list the exact commands you ran:

```bash
# Example:
git clone https://github.com/username/wikieduself.git
cd wikieduself
npm install
npm run dev
```

## Screenshots
If applicable, add screenshots to help explain your problem.

## Additional Context
Add any other context about the problem here, such as:
- Are you behind a corporate firewall?
- Are you using any proxy settings?
- Have you successfully set up similar projects before?
- Any other relevant information

## Checklist
Before submitting, please confirm:

- [ ] I have read the README.md file
- [ ] I have checked the existing issues for similar problems
- [ ] I have provided all the requested information above
- [ ] I have tried the basic troubleshooting steps (restart terminal, clear npm cache, etc.)

## Help Needed
What specific help do you need?

- [ ] Installation guidance
- [ ] Development environment setup
- [ ] Dependency issues
- [ ] Build/compilation problems
- [ ] Running the application
- [ ] Contributing setup
- [ ] Other: ___________

---

## For Maintainers

### Troubleshooting Checklist
- [ ] Verify Node.js version compatibility (18+)
- [ ] Check for common dependency conflicts
- [ ] Verify environment variables if needed
- [ ] Test reproduction steps
- [ ] Provide step-by-step solution
- [ ] Update documentation if needed

### Common Solutions
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`
- Check Node.js version: `node --version` (should be 18+)
- Verify Git installation and configuration
- Check for port conflicts (default: 5173)