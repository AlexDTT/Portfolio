import{u,a as g,w as m,r as o,j as e,N as b,L as d,l as w,b as l,c as _,O as v,d as f}from"./index-Blzqi0rU.js";import{M as y,r as x}from"./index-BD1rP3lA.js";const k=`# Natas 0-3: Warm-up

These are introductory levels: the password for the next level is sitting in the page itself, either in the visible HTML or in an HTML comment, so the only tool needed is the browser's view-source. No exploitation required.

Start by logging in to <http://natas0.natas.labs.overthewire.org>, then read each page to find what unlocks the next level.
`,j=`# Natas 4: Referer header

**Vulnerability:** access control based on the \`Referer\` request header.

The page only grants access to visitors who arrive from the natas5 page, which it checks via the \`Referer\` request header, a value fully under the client's control.

## Approach

I used Burp Suite as an intercepting proxy, caught the request, and rewrote the header to the natas5 URL:

\`\`\`http
Referer: http://natas5.natas.labs.overthewire.org/
\`\`\`

Forwarding the edited request returned the password.
`,N=`# Natas 5: Cookie value

**Vulnerability:** client-side authorization flag stored in a cookie.

Access is gated by a login cookie (\`loggedin=0\`). The flag lives entirely client-side, so it can be flipped.

## Approach

I changed the cookie value to \`loggedin=1\` (editing it in the browser or forwarding a Burp-intercepted request) and reloaded to gain access.

\`\`\`http
Cookie: loggedin=1
\`\`\`
`,S=`# Natas 6: Include-file disclosure

**Vulnerability:** sensitive include file served directly by the web server.

The form checks my input against a secret that the code pulls in from \`includes/secret.inc\`. That include file is served directly, so requesting it in the browser exposes the secret.

Submitting that value in the form returned the password.
`,T="# Natas 7: Local file inclusion\n\n**Vulnerability:** user-controlled parameter passed straight to `include` (path traversal).\n\nThe page loads its content through a `page` parameter, e.g. `index.php?page=home`, and an HTML comment hinted that the password lives under `/etc/natas_webpass/`. The parameter is passed straight to `include`, so directory traversal reaches any file on disk.\n\n## Payload\n\nAfter some trial and error with `../`, this read the next password:\n\n```\nindex.php?page=../../../../etc/natas_webpass/natas8\n```\n",I=`# Natas 8: Reversible encoding

**Vulnerability:** "secret" protected only by reversible encoding, with the encoder visible in the source.

The page compares my input against a hard-coded "encoded secret", and the source shows the \`encodeSecret\` function it used: base64-encode, reverse the string, then hex-encode (applied in that order).

## Approach

Because every step is reversible, I ran the pipeline backwards on the stored value (hex-decode, reverse, base64-decode) to recover the plaintext secret, then submitted it.

\`\`\`
encode:  base64  →  reverse  →  hex
decode:  hex⁻¹   →  reverse  →  base64⁻¹
\`\`\`
`,R="# Natas 9: Command injection\n\n**Vulnerability:** unsanitised input concatenated into a shell `grep` command.\n\nThe search feature drops my input straight into a shell `grep` command with no sanitisation, so a shell separator lets me append my own command.\n\n## Payload\n\n```\n; cat /etc/natas_webpass/natas10 #\n```\n\n- `;` ends grep's command\n- `cat` prints the password file\n- `#` comments out the trailing part of the original command\n",q="# Natas 10: Command injection with a filter\n\n**Vulnerability:** argument injection into `grep` despite a metacharacter blacklist.\n\nSame `grep` sink as natas9, but now the input is filtered for shell metacharacters (`;`, `|`, `&`, backticks, etc.), so the separator trick is blocked.\n\n## Approach\n\nInstead of escaping `grep`, abuse grep's own arguments: supply a pattern that matches anything plus an extra file path, so `grep` reads the password file as a second input and prints its contents.\n\n```\n.* /etc/natas_webpass/natas11 #\n```\n",P=`# Natas 11: XOR-encrypted cookie

**Vulnerability:** client-side state "protected" by XOR with a static key (known-plaintext attack).

Reading the source shows the app stores its state in a cookie that is XOR-encrypted and then base64-encoded, carrying a small JSON object with a \`showpassword\` boolean. Setting that flag to \`yes\` makes the page print the password.

## Approach

1. Recover the XOR key from the known default data (plaintext XOR ciphertext = key).
2. Re-create the cookie with \`showpassword\` set to true using that key.
3. Intercept the request in Burp and swap in the forged cookie.
`,L=`# Natas 12: File upload via extension swap

**Vulnerability:** server trusts a client-supplied filename/extension for uploads.

The upload form carries a hidden field that hard-codes the saved filename (including its extension). The server trusts that field, so rewriting it from \`.jpg\` to \`.php\` makes my file land as PHP, which the server then executes when the file is opened.

## Approach

I intercepted the upload, changed the hidden filename field to a \`.php\` name, and uploaded this payload:

\`\`\`php
<?php echo file_get_contents('/etc/natas_webpass/natas13'); ?>
\`\`\`

Opening the uploaded file ran the PHP and printed the password.
`,O="# Natas 13: Magic-byte bypass\n\n**Vulnerability:** file-type check that only inspects the first few bytes (`exif_imagetype()`).\n\nThe extension swap from natas12 is now blocked by an `exif_imagetype()` check, but that function only inspects the first few bytes of the file. So I kept the `.php` extension (again rewriting the hidden filename field to `.php`) and prepended JPEG magic bytes (`FF D8 FF E0`) with `hexedit` so the file passes as an image.\n\n## Gotcha\n\nEditing the leading bytes corrupted the file enough that the PHP no longer executed. The workaround that worked was to leave some blank lines after the fake header and then paste the same PHP payload a few times, so at least one copy survived intact and ran.\n\n```php\n<?php echo file_get_contents('/etc/natas_webpass/natas14'); ?>\n```\n",V=`# Natas 14: SQL injection (auth bypass)

**Vulnerability:** user input concatenated directly into a SQL query.

The login query concatenates the username and password straight into the SQL string. A classic injection in the username field closes the quote, forces a condition that is always true, and comments out the rest of the query (including the password check):

\`\`\`sql
" OR 1=1 -- -
\`\`\`

The login succeeds and the page returns the password.
`,A=`# Natas 15: Boolean blind SQL injection

**Vulnerability:** SQL injection where the only output is a true/false signal.

This level only reveals whether a user exists, never the password, so it has to be extracted one character at a time. First I confirmed \`natas16\` exists, then used injected \`SUBSTRING()\` conditions as a true/false oracle, reading the "user exists" response as the yes/no signal.

## Payload

\`\`\`sql
natas16" AND SUBSTRING(password,1,1) > 'm' -- -
\`\`\`

Using \`<\` / \`>\` comparisons (binary search per character) rather than testing every letter made each character far quicker to pin down. I scripted the requests in Python to automate the whole extraction.

> **Note to self:** substring extraction really is required here; the only real choice is how you guess each character, and range comparisons beat a linear scan.
`,B="# Natas 16: Command-injection oracle under a filter\n\n**Vulnerability:** command substitution inside a quoted `grep` argument, used as a boolean oracle.\n\nMy input is placed inside double quotes and passed to `grep` against a dictionary, with several metacharacters filtered. Because the input sits inside `\"…\"`, the byte/XOR tricks don't apply, but command substitution `$(…)` still works, and it turns the outer `grep` into a yes/no oracle.\n\n## Approach\n\nRun an inner `grep` against the password file and feed its output back into the outer grep's pattern:\n\n```bash\n$(grep ^a /etc/natas_webpass/natas17)\n```\n\nOn its own that is ambiguous. The trick is to append a marker word after the substitution:\n\n```bash\n$(grep ^a /etc/natas_webpass/natas17)damaging\n```\n\n- Pick a marker word that **is** in the dictionary (I used `damaging`).\n- **Wrong guess:** the inner grep finds nothing, so the outer grep searches for just the marker; the marker is in the dictionary and gets printed.\n- **Correct prefix:** the inner grep matches, so the outer pattern becomes `<password-text><marker>`, which isn't in the dictionary and prints nothing.\n\nSo the marker appearing means the guess is wrong, and the marker absent means that character is confirmed. I walked the password one character at a time and scripted the brute force as in natas15.\n",C=`# Natas 17: Blind SQL injection (time-based)

**Vulnerability:** SQL injection with no visible output; response timing is the only signal.

> Write-up pending: notes for this level haven't been written up yet.

- [ ] Document the time-based payload
`,F=`# Natas 18: Admin session (in progress)

**Goal:** log in as admin to retrieve the credentials.

So far I've been reading the provided code and poking at the session checks in Burp. My current read is that Burp alone probably won't crack this one: the server hands out a session ID and treats one specific ID as the admin, so the real task is finding/forcing that admin session rather than tampering with a single request.

## To do

- [ ] Work out how the admin session is identified and reach it

**Status:** not solved yet.
`,h=Object.assign({"/src/writeups/natas/levels/natas00-03.md":k,"/src/writeups/natas/levels/natas04.md":j,"/src/writeups/natas/levels/natas05.md":N,"/src/writeups/natas/levels/natas06.md":S,"/src/writeups/natas/levels/natas07.md":T,"/src/writeups/natas/levels/natas08.md":I,"/src/writeups/natas/levels/natas09.md":R,"/src/writeups/natas/levels/natas10.md":q,"/src/writeups/natas/levels/natas11.md":P,"/src/writeups/natas/levels/natas12.md":L,"/src/writeups/natas/levels/natas13.md":O,"/src/writeups/natas/levels/natas14.md":V,"/src/writeups/natas/levels/natas15.md":A,"/src/writeups/natas/levels/natas16.md":B,"/src/writeups/natas/levels/natas17.md":C,"/src/writeups/natas/levels/natas18.md":F}),$=Object.assign({}),E=s=>/^([a-z]+:|\/\/)/i.test(s),M=(s,n)=>decodeURI(new URL(s,`http://local${n}`).pathname),W=(s,n)=>h[`/src/writeups/${s.id}/${n}`],H=(s,n)=>{var a,t;return((t=(a=W(s,n))==null?void 0:a.match(/^#\s+(.+)$/m))==null?void 0:t[1])??l(n)};function Q({src:s,alt:n=""}){const[a,t]=o.useState(!1),r=o.useCallback(()=>t(!1),[]),i=o.useCallback(()=>{},[]);return e.jsxs(e.Fragment,{children:[e.jsx("button",{type:"button",className:"level__image",onClick:()=>t(!0),children:e.jsx("img",{src:s,alt:n,loading:"lazy"})}),n&&e.jsx("span",{className:"level__caption",children:n}),a&&e.jsx(f,{images:[{src:s,alt:n}],index:0,onClose:r,onStep:i})]})}function G({series:s,file:n}){const a=`/src/writeups/${s.id}/${n}`,t=_(s,n),r={h1:"h2",h2:"h3",a({href:i,children:c}){return e.jsx("a",{href:i,target:"_blank",rel:"noreferrer",children:c})},img({src:i="",alt:c}){const p=E(i)?i:$[M(i,a)]||i;return e.jsx(Q,{src:p,alt:c})}};return e.jsxs("article",{className:"level",id:l(n),children:[e.jsx(y,{remarkPlugins:[x],components:r,children:h[a]}),(t==null?void 0:t.owasp)&&e.jsxs("p",{className:"level__owasp",children:[e.jsx("span",{className:"tag",children:t.owasp}),"OWASP Top 10: ",v[t.owasp]]})]})}function D(){const{seriesId:s}=u(),{hash:n}=g(),a=m.find(t=>t.id===s);return o.useEffect(()=>{var t;n&&((t=document.getElementById(n.slice(1)))==null||t.scrollIntoView({block:"start"}))},[]),a?e.jsxs(e.Fragment,{children:[e.jsxs("header",{className:"page-head",children:[e.jsxs("p",{className:"muted",children:[e.jsx(d,{to:"/writeups",children:"write-ups"})," / ",a.category]}),e.jsx("h1",{children:a.title}),e.jsx("p",{children:a.summary}),e.jsxs("p",{className:"muted",children:[w(a)," ·"," ",e.jsx("a",{href:a.repo,target:"_blank",rel:"noreferrer",children:"repo ↗"})]})]}),e.jsxs("div",{className:"report",children:[e.jsxs("details",{className:"report__index",children:[e.jsx("summary",{children:"jump to a level"}),e.jsx("ol",{children:a.levels.map(t=>e.jsx("li",{children:e.jsx(d,{to:`#${l(t)}`,children:H(a,t)})},t))})]}),e.jsx("div",{className:"report__body",children:a.levels.map((t,r)=>e.jsxs("div",{children:[r>0&&e.jsx("hr",{}),e.jsx(G,{series:a,file:t})]},t))})]})]}):e.jsx(b,{to:"/writeups",replace:!0})}export{D as default};
