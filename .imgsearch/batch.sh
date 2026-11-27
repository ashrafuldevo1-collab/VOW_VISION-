#!/bin/bash
# Runs a batch of image searches in parallel; each entry: key|query
cd /home/z/my-project/.imgsearch
run() {
  k="$1"; q="$2"
  if [ -s "$k.json" ]; then echo "SKIP $k"; return; fi
  timeout 150 z-ai image-search -q "$q" --count 6 --gl us --no-rank > "$k.json" 2> "$k.err"
  echo "DONE $k exit=$? bytes=$(wc -c < "$k.json")"
}
case "$1" in
  b1)
    run beach "luxury destination wedding on tropical beach at sunset with ceremony arch" &
    run garden "romantic garden wedding venue with flowers and fairy lights outdoor reception" &
    run palace "royal palace luxury wedding venue ornate grand hall interior" &
    run ballroom "grand luxury ballroom event venue interior with crystal chandeliers" &
    run corporategala "elegant corporate gala dinner event with stage lighting and round tables" &
    run conference "modern corporate conference stage with professional lighting and audience" &
    ;;
  b2)
    run birthday "luxurious birthday celebration party decoration with balloons and cake golden theme" &
    run engagement "elegant engagement ceremony decoration with rings and flowers warm tones" &
    run private "sophisticated private celebration dinner party intimate elegant setting candles" &
    run floral "luxurious wedding floral decoration with white roses and greenery stage backdrop" &
    run tablesetting "elegant wedding table setting with gold accents candles fine dining catering" &
    run bride "elegant bride portrait photography in wedding dress soft light editorial" &
    ;;
  b3)
    run groom "distinguished groom wedding photography portrait in tuxedo" &
    run lighting "warm romantic event lighting decoration string lights candles lanterns evening" &
    run photography "wedding photographer and videographer working at event with cameras" &
    run rooftop "luxury rooftop terrace event venue at dusk with city view and lights" &
    run conservatory "elegant glass conservatory wedding venue with greenery and chandeliers" &
    run banquethall "luxurious banquet hall decorated for wedding celebration with drapery" &
    ;;
  b4)
    run team1 "professional business portrait of elegant event planner woman smiling headshot" &
    run team2 "professional headshot portrait of handsome wedding photographer man" &
    run team3 "professional headshot portrait of elegant female creative director" &
    run team4 "professional headshot portrait of male executive event producer in suit" &
    run team5 "professional headshot portrait of female florist designer smiling" &
    run team6 "professional headshot portrait of male chef caterer in white uniform" &
    ;;
  b5)
    run planningwork "wedding planner working on event details with clipboard and moodboard elegant desk" &
    run champagne "champagne glasses toast at elegant wedding celebration warm golden light" &
    run dancefloor "wedding dance floor celebration sparklers evening party luxury" &
    run cake "luxury wedding cake elegant white and gold design" &
    ;;
esac
wait
echo "BATCH $1 COMPLETE"
