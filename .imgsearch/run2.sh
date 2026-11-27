#!/bin/bash
# Batch image search runner — sequential with per-file output
cd /home/z/my-project/.imgsearch

declare -A Q=(
  [hero]="elegant luxury wedding ceremony outdoor cinematic wide shot with floral arch and candles"
  [reception]="luxury wedding reception ballroom with chandeliers and elegant table decor at night"
  [beach]="luxury destination wedding on tropical beach at sunset with ceremony arch"
  [garden]="romantic garden wedding venue with flowers and fairy lights outdoor reception"
  [palace]="royal palace luxury wedding venue ornate grand hall interior"
  [ballroom]="grand luxury ballroom event venue interior with crystal chandeliers"
  [corporategala]="elegant corporate gala dinner event with stage lighting and round tables"
  [conference]="modern corporate conference stage with professional lighting and audience"
  [birthday]="luxurious birthday celebration party decoration with balloons and cake golden theme"
  [engagement]="elegant engagement ceremony decoration with rings and flowers warm tones"
  [private]="sophisticated private celebration dinner party intimate elegant setting candles"
  [floral]="luxurious wedding floral decoration with white roses and greenery stage backdrop"
  [tablesetting]="elegant wedding table setting with gold accents candles fine dining catering"
  [bride]="elegant bride portrait photography in wedding dress soft light editorial"
  [groom]="distinguished groom wedding photography portrait in tuxedo"
  [lighting]="warm romantic event lighting decoration string lights candles lanterns evening"
  [photography]="wedding photographer and videographer working at event with cameras"
  [rooftop]="luxury rooftop terrace event venue at dusk with city view and lights"
  [conservatory]="elegant glass conservatory wedding venue with greenery and chandeliers"
  [banquethall]="luxurious banquet hall decorated for wedding celebration with drapery"
  [team1]="professional business portrait of elegant event planner woman smiling headshot"
  [team2]="professional headshot portrait of handsome wedding photographer man"
  [team3]="professional headshot portrait of elegant female creative director"
  [team4]="professional headshot portrait of male executive event producer in suit"
  [team5]="professional headshot portrait of female florist designer smiling"
  [team6]="professional headshot portrait of male chef caterer in white uniform"
  [planningwork]="wedding planner working on event details with clipboard and moodboard elegant desk"
  [champagne]="champagne glasses toast at elegant wedding celebration warm golden light"
  [dancefloor]="wedding dance floor celebration sparklers evening party luxury"
  [cake]="luxury wedding cake elegant white and gold design"
)

for k in "${!Q[@]}"; do
  if [ -f "$k.json" ] && [ -s "$k.json" ]; then
    echo "SKIP $k"
    continue
  fi
  echo "RUN  $k"
  timeout 150 z-ai image-search -q "${Q[$k]}" --count 6 --gl us --no-rank > "$k.json" 2> "$k.err"
  echo "DONE $k ($?)"
done
echo "ALL_DONE"
