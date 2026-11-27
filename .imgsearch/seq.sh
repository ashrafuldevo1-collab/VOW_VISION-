#!/bin/bash
# Sequential image search runner — reliable under rate limits
cd /home/z/my-project/.imgsearch
run() {
  k="$1"; q="$2"
  if [ -s "$k.json" ] && grep -q '"success": true' "$k.json"; then echo "SKIP $k"; return; fi
  for attempt in 1 2 3; do
    timeout 120 z-ai image-search -q "$q" --count 6 --gl us --no-rank > "$k.json" 2> "$k.err"
    if grep -q '"success": true' "$k.json"; then echo "OK   $k (attempt $attempt)"; sleep 1; return; fi
    echo "RETRY $k attempt $attempt failed"; sleep 4
  done
  echo "FAIL $k"
}
run corporategala "elegant corporate gala dinner event with stage lighting and round tables"
run ballroom "grand luxury ballroom event venue interior with crystal chandeliers"
run conference "modern corporate conference stage with professional lighting and audience"
run garden "romantic garden wedding venue with flowers and fairy lights outdoor reception"
run birthday "luxurious birthday celebration party decoration with balloons and cake golden theme"
run engagement "elegant engagement ceremony decoration with rings and flowers warm tones"
run private "sophisticated private celebration dinner party intimate elegant setting candles"
run floral "luxurious wedding floral decoration with white roses and greenery stage backdrop"
run tablesetting "elegant wedding table setting with gold accents candles fine dining catering"
run bride "elegant bride portrait photography in wedding dress soft light editorial"
run groom "distinguished groom wedding photography portrait in tuxedo"
run lighting "warm romantic event lighting decoration string lights candles lanterns evening"
run photography "wedding photographer and videographer working at event with cameras"
run rooftop "luxury rooftop terrace event venue at dusk with city view and lights"
run conservatory "elegant glass conservatory wedding venue with greenery and chandeliers"
run banquethall "luxurious banquet hall decorated for wedding celebration with drapery"
run team1 "professional business portrait of elegant event planner woman smiling headshot"
run team2 "professional headshot portrait of handsome wedding photographer man"
run team3 "professional headshot portrait of elegant female creative director"
run team4 "professional headshot portrait of male executive event producer in suit"
run team5 "professional headshot portrait of female florist designer smiling"
run team6 "professional headshot portrait of male chef caterer in white uniform"
run planningwork "wedding planner working on event details with clipboard and moodboard elegant desk"
run champagne "champagne glasses toast at elegant wedding celebration warm golden light"
run dancefloor "wedding dance floor celebration sparklers evening party luxury"
run cake "luxury wedding cake elegant white and gold design"
echo "SEQUENTIAL COMPLETE"
