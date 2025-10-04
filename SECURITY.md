# Security Policy

## 🛡️ Supported Versions

We actively support and provide security updates for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 2.0.x   | ✅ Yes             |
| < 2.0   | ❌ No              |

## 🔒 Security Best Practices

### For Users

When deploying LeagueNite:

- ✅ **Use environment variables** for all secrets (never commit .env files)
- ✅ **Enable HTTPS** in production environments
- ✅ **Use strong JWT secret keys** (minimum 256-bit)
- ✅ **Keep dependencies updated** regularly
- ✅ **Implement rate limiting** to prevent abuse
- ✅ **Use secure database passwords** (minimum 16 characters)
- ✅ **Enable PostgreSQL SSL** connections in production
- ✅ **Regular security audits** of your deployment

### For Developers

- ✅ Never commit credentials or secrets
- ✅ Use `env.template` for environment variable examples
- ✅ Follow principle of least privilege
- ✅ Validate and sanitize all user inputs
- ✅ Use parameterized queries to prevent SQL injection
- ✅ Keep dependencies updated
- ✅ Run security scanners on code

## 🚨 Reporting a Vulnerability

### ⚠️ **DO NOT** report security vulnerabilities through public GitHub issues

Security vulnerabilities should be reported privately to protect users.

### How to Report

**Preferred Method: GitHub Security Advisory**
1. Go to [Security Advisories](https://github.com/jayAyers/leagueNite-public/security/advisories)
2. Click "New Draft Security Advisory"
3. Fill in the details
4. Submit

**Alternative: Email**
- Contact: (maintainer email if available)
- Subject: "LeagueNite Security Vulnerability Report"

### What to Include

Please provide:

- **Description** - Clear explanation of the vulnerability
- **Impact** - What could an attacker do?
- **Steps to Reproduce** - How to demonstrate the issue
- **Affected Components** - Which parts of the system
- **Severity Assessment** - Your estimate (Low/Medium/High/Critical)
- **Suggested Fix** - If you have ideas (optional)
- **Your Contact Info** - So we can follow up

### Example Report

```
Title: SQL Injection in User Search

Description: The user search endpoint is vulnerable to SQL injection due to
unsanitized input in the search query parameter.

Impact: An attacker could:
- Read sensitive data from the database
- Modify or delete database records
- Potentially gain administrative access

Steps to Reproduce:
1. Navigate to /api/users/search
2. Send request with payload: ' OR '1'='1
3. Observe that all users are returned

Affected Components:
- File: LeagueNiteAPI/Controllers/UsersController.cs
- Line: 123
- Endpoint: GET /api/users/search

Severity: HIGH

Suggested Fix: Use parameterized queries instead of string concatenation
```

## ⏱️ Response Timeline

We take security seriously and aim to respond quickly:

- **Initial Response:** Within 48 hours
- **Status Update:** Within 5 business days
- **Fix Timeline:** Depends on severity
  - **Critical:** Immediate (hours to 1 day)
  - **High:** 1-7 days
  - **Medium:** 7-30 days
  - **Low:** 30-90 days

## 🔄 Disclosure Process

1. **Report Received** - We acknowledge your report
2. **Investigation** - We verify and assess the vulnerability
3. **Fix Development** - We develop and test a patch
4. **Advisory Draft** - We prepare security advisory
5. **Coordinated Disclosure** - We notify you before public release
6. **Public Disclosure** - We release fix and advisory
7. **Credit Given** - We acknowledge your contribution (if desired)

## 🏆 Security Hall of Fame

We recognize security researchers who responsibly disclose vulnerabilities:

<!--
Template:
- **[Researcher Name](link)** - [Vulnerability Type] - [Date]
-->

*No reports yet - be the first to help secure LeagueNite!*

## 🔐 Security Features

### Built-in Security

LeagueNite includes:

- ✅ **JWT Authentication** - Secure token-based auth with refresh tokens
- ✅ **Password Hashing** - BCrypt for secure password storage
- ✅ **Input Validation** - Comprehensive input sanitization
- ✅ **Rate Limiting** - Protection against brute force attacks
- ✅ **CORS Configuration** - Controlled cross-origin requests
- ✅ **SQL Injection Protection** - Parameterized queries via Entity Framework
- ✅ **XSS Protection** - Content Security Policy headers
- ✅ **HTTPS Enforcement** - Redirect HTTP to HTTPS in production

### Security Headers

We implement security headers:
- `Content-Security-Policy`
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: no-referrer`
- `Permissions-Policy`

## 📦 Dependency Security

### Automated Scanning

We use:
- **Dependabot** - Automated dependency updates
- **GitHub Code Scanning** - Static analysis
- **npm audit** - JavaScript dependency scanning
- **dotnet list package --vulnerable** - .NET vulnerability scanning

### Update Policy

- Security patches are applied ASAP
- Minor updates reviewed monthly
- Major updates reviewed quarterly
- Breaking changes announced in advance

## 🔍 Security Audit Logs

For production deployments, we recommend:
- Enable audit logging
- Monitor authentication attempts
- Track privilege escalation
- Log API access patterns
- Alert on suspicious activity

## 📚 Security Resources

### Documentation
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [.NET Security Best Practices](https://learn.microsoft.com/en-us/aspnet/core/security/)
- [React Security](https://reactjs.org/docs/dom-elements.html#dangerouslysetinnerhtml)

### Tools
- [OWASP ZAP](https://www.zaproxy.org/) - Security testing
- [Snyk](https://snyk.io/) - Dependency scanning
- [SonarQube](https://www.sonarqube.org/) - Code quality & security

## 🙏 Responsible Disclosure

We appreciate security researchers who:
- Give us reasonable time to fix issues before public disclosure
- Don't exploit vulnerabilities beyond proof-of-concept
- Don't access/modify other users' data
- Don't perform attacks that could harm availability

## ⚖️ Legal

- We will not pursue legal action against security researchers who follow responsible disclosure
- We may provide recognition but do not offer monetary rewards
- By submitting a report, you agree to our terms

## 📞 Contact

For security concerns:
- **GitHub Security Advisory** (preferred)
- **Email** - (if provided)
- **Issue tracker** - For non-sensitive security discussions

For general questions, use [GitHub Discussions](https://github.com/jayAyers/leagueNite-public/discussions).

---

**Thank you for helping keep LeagueNite secure!** 🔒

*Last updated: October 4, 2025*
