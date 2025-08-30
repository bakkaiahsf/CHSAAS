# MCP (Model Context Protocol) Configuration

## Overview

This document describes the MCP configuration setup for the BRITS-AI project, including custom registry configuration and server setup.

## Configuration Files

### 1. `.mcp.json` - Main MCP Configuration

```json
{
  "registries": {
    "@acme": "https://acme.com/r/{name}.json"
  },
  "mcpServers": {
    "shadcn": {
      "command": "npx",
      "args": ["shadcn@latest", "mcp"]
    }
  }
}
```

**Purpose**: 
- Configures custom registries for MCP packages
- Defines available MCP servers for the project
- Enables integration with external package registries

### 2. `.npmrc` - NPM Registry Configuration

```
# Registry configuration for @acme packages
@acme:registry=https://acme.com/r/

# Default registry for other packages
registry=https://registry.npmjs.org/

# Auto-install peer dependencies
auto-install-peers=true

# Use exact versions by default
save-exact=true
```

**Purpose**:
- Maps @acme scoped packages to custom registry
- Maintains default npm registry for other packages
- Configures npm behavior for dependency management

### 3. `.claude/settings.local.json` - Claude MCP Integration

```json
{
  "permissions": {
    "allow": [
      "mcp__context7__resolve-library-id",
      "mcp__context7__get-library-docs",
      "Bash(npm run lint)",
      "Bash(npm run typecheck:*)",
      "mcp__playwright__browser_navigate",
      "mcp__playwright__browser_click",
      "mcp__playwright__browser_take_screenshot",
      "mcp__playwright__browser_close",
      "Bash(git add:*)",
      "Bash(git log:*)",
      "Bash(pnpm dlx:*)"
    ]
  },
  "enableAllProjectMcpServers": true,
  "enabledMcpjsonServers": [
    "shadcn"
  ]
}
```

**Purpose**:
- Enables MCP server integration with Claude Code
- Configures permissions for MCP operations
- Manages enabled MCP servers

## Registry Configuration Details

### @acme Registry Setup

The `@acme` registry is configured to resolve packages from:
```
https://acme.com/r/{name}.json
```

**URL Pattern Explanation**:
- `{name}` - Placeholder for package name
- Example: `@acme/ui-components` → `https://acme.com/r/ui-components.json`

### Package Installation from Custom Registry

To install packages from the @acme registry:

```bash
# Install a specific @acme package
npm install @acme/package-name

# Install with version specification
npm install @acme/package-name@1.2.3

# View available packages
npm search @acme/
```

## MCP Servers

### Shadcn MCP Server

**Configuration**:
```json
{
  "command": "npx",
  "args": ["shadcn@latest", "mcp"]
}
```

**Purpose**:
- Provides shadcn/ui component integration
- Enables component installation and management via MCP
- Supports latest version management

**Usage**:
- Automatically available when MCP is enabled
- Used for component management and installation
- Integrates with Claude Code for enhanced development experience

## Verification Commands

### Check NPM Configuration
```bash
# View all npm configuration
npm config list

# Check specific registry configuration
npm config get @acme:registry

# Verify registry accessibility
npm ping --registry https://acme.com/r/
```

### Validate MCP Configuration
```bash
# Validate JSON syntax
node -e "console.log('MCP Config Valid:', JSON.parse(require('fs').readFileSync('.mcp.json', 'utf8')))"

# Check MCP server availability
npx shadcn@latest mcp --help
```

## Troubleshooting

### Common Issues

#### Registry Not Accessible
```bash
# Error: Registry not responding
npm ERR! network timeout
```

**Solutions**:
1. Check network connectivity
2. Verify registry URL is correct
3. Check authentication if required
4. Test with curl: `curl https://acme.com/r/`

#### MCP Server Not Loading
```bash
# Error: MCP server failed to start
```

**Solutions**:
1. Check `.mcp.json` syntax validity
2. Ensure command is available: `npx shadcn@latest --version`
3. Verify permissions in Claude settings
4. Restart Claude Code

#### Package Installation Fails
```bash
# Error: Package not found in registry
npm ERR! 404 Not Found - GET https://acme.com/r/package-name.json
```

**Solutions**:
1. Verify package name and scope
2. Check registry URL pattern
3. Confirm package exists in registry
4. Verify authentication if required

## Security Considerations

### Registry Security
- Only use trusted registries
- Verify SSL certificates for HTTPS registries
- Implement authentication for private registries
- Monitor package integrity and signatures

### MCP Permissions
- Review permissions in `.claude/settings.local.json`
- Limit permissions to necessary operations only
- Regularly audit enabled MCP servers
- Monitor for unauthorized MCP server additions

## Development Workflow

### Adding New @acme Packages

1. **Search for packages**:
   ```bash
   npm search @acme/
   ```

2. **Install package**:
   ```bash
   npm install @acme/new-package
   ```

3. **Verify installation**:
   ```bash
   npm list @acme/new-package
   ```

### Updating MCP Configuration

1. **Modify `.mcp.json`**
2. **Validate configuration**:
   ```bash
   node -e "JSON.parse(require('fs').readFileSync('.mcp.json', 'utf8'))"
   ```
3. **Restart Claude Code** to apply changes
4. **Test MCP functionality**

## Maintenance

### Regular Tasks

- **Monthly**: Review and update MCP server versions
- **Quarterly**: Audit registry access and permissions
- **Annually**: Review security settings and access controls

### Configuration Backup

Important files to backup:
- `.mcp.json`
- `.npmrc`
- `.claude/settings.local.json`

### Version Control

Files tracked in git:
- ✅ `.mcp.json` - Project MCP configuration
- ✅ `.npmrc` - NPM registry configuration
- ❌ `.claude/settings.local.json` - User-specific Claude settings

## Integration with BRITS-AI

The MCP configuration supports:
- **Component Management**: Via shadcn MCP server
- **Custom Packages**: Through @acme registry
- **Development Tools**: Enhanced with Claude Code integration
- **Package Discovery**: Automated through registry resolution

This setup enables seamless integration of custom packages and tools within the BRITS-AI compliance platform development environment.