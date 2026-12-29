# Precisa do Node. Na primeira vez: npm i three esbuild
node bake.mjs
npx esbuild main.js --bundle --minify --format=iife --outfile=x.js
node -e "const f=require('fs'),h=f.readFileSync('index.html','utf8'),j=f.readFileSync('x.js','utf8').replace(/<\/script/g,'<\\\\/script');f.writeFileSync('../index.html',h.replace('<script src=\"x.js\"></script>',()=>'<script>'+j+'</script>'));f.unlinkSync('x.js')"
