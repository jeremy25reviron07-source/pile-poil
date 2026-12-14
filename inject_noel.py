# Injecte noel_src.js dans index.html (remplace l'ancien bloc s'il existe) — à relancer après chaque modif de noel_src.js
import re
s = open('index.html').read(); src = open('noel_src.js').read() + '\n' + open('noel_mondes.js').read() + '\n' + open('noel_cibles.js').read()
A, B = '/* NOEL-DEBUT */', '/* NOEL-FIN */'
block = A + '\n' + src + '\n' + B + '\n'
if A in s:
    s = s[:s.index(A)] + block + s[s.index(B) + len(B) + 1:]
else:
    i = s.rindex('</script>\n</body>'); s = s[:i] + block + s[i:]
s = s.replace("/[?&](duel|salle|tour|ami|achat)=/.test(q)) return;", "/[?&](duel|salle|tour|ami|achat|cadeau)=/.test(q)) return;")
old = "'hwmap', 'ville'].includes(G.screen)) drawOnline();"
if old in s: s = s.replace(old, "'hwmap', 'ville', 'noelmap', 'noelsapin', 'noelvilles', 'noelgift', 'noelwrap'].includes(G.screen)) drawOnline();")
assert "'noelwrap'].includes(G.screen)) drawOnline();" in s
open('index.html', 'w').write(s); print('ok', len(s))
