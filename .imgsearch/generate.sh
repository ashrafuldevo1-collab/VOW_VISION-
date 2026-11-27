#!/bin/bash
# Generates src/lib/media.ts from .imgsearch/*.json results
cd /home/z/my-project/.imgsearch
OUT=/home/z/my-project/src/lib/media-generated.json
echo "{" > $OUT
first=1
for f in *.json; do
  key="${f%.json}"
  # extract first 6 original_urls from the results array
  urls=$(node -e "
    const fs=require('fs');
    try {
      const j=JSON.parse(fs.readFileSync('$f','utf8'));
      if(j.success && Array.isArray(j.results)){
        console.log(JSON.stringify(j.results.map(r=>r.original_url).slice(0,6)));
      } else console.log('[]');
    } catch(e){ console.log('[]'); }
  ")
  if [ $first -eq 1 ]; then first=0; else echo "," >> $OUT; fi
  echo "  \"$key\": $urls" >> $OUT
done
echo "}" >> $OUT
echo "Generated $OUT"
