#!/bin/zsh
# Renderar alla tagningar i full storlek (ca 9 timmar på en M1). Kan avbrytas och köras igen: färdiga bilder hoppas över.
# Sedan: python3 montera.py <mapp>/tag <mapp>/klar 1280 ../../film/zoomin-data.json   och   koda.py <mapp>/klar ../../film/zoomin.mp4 1280 1900
cd "${0:h}"; UT="${1:-$HOME/Library/Caches/pluggparken-zoomin}/tag"; mkdir -p "$UT"
r(){ blender -b --factory-startup -P $1.py -- "$UT" $2 $3 $4 2>&1 | grep -E "KLAR|rror|line " }
r t1_hand 1280 12 0:27.8
r t2_hud 1280 12 26.6:34.2
r t3_hornlager 1280 12 32.8:42.4
r t5_karna 1280 12 58.8:71.6
r t6_nukleosom 1280 12 69.8:77.6
r t7_dna 1280 12 75.8:97
r t9_atomkarna 1088 10 112.4:130.8
r t10_kvark 1088 10 129:147.6
r t4_cell 1024 8 41:60.4
r t8_atom 960 8 95.2:113.6
