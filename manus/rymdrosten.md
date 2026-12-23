# Byt rösten i Rymdlabbet till Tommy

Läraren tycker att Paul Axel låter för nedstämd. Hela Rymdlabbet ska ha samma röst som Människokroppens resor (Tommy Thunström, `6eknYWL7D5Z4nRkDy15t`), lite piggare. Röst och inställningar står överst i varje manus och läses av skriptet. Nyckeln `ELEVENLABS_API_KEY` ska ligga i `.env.local`.

1. Prova en replik och låt läraren lyssna: `node skript/elevenlabs.js manus/stjarna-manus.txt ljud/stjarna --om s0-1`
2. Gör om alla (129 repliker plus slutraden i svarta hål, ungefär 17 000 tecken):

```
node skript/elevenlabs.js manus/jattar-manus.txt ljud/jattar --alla
node skript/elevenlabs.js manus/resa-manus.txt ljud/resa --alla
node skript/elevenlabs.js manus/svarthal-manus.txt ljud/svarthal --alla
node skript/elevenlabs.js manus/zooma-manus.txt ljud/zoom --alla
node skript/elevenlabs.js manus/zoomin-manus.txt ljud/zoomin --alla
node skript/elevenlabs.js manus/stjarna-manus.txt ljud/stjarna --alla
```

3. Lyssna särskilt på Polstjärnan (jattar s6-1), Stephenson (jattar s13-1) och "tuusen". Stavningarna "Pool stjärnan" och "två sträck arton" är lärarens val för uttalets skull. Ändra stavningen i manuset och gör om med `--om` om det låter fel.
4. Höj versionen, annars spelar webbläsaren de gamla filerna: `VOICE_VER` i `svarthal.js`, `?v=` i `tourVoice` (`ovriga/solsystemet/index.html`), i `tAudio` (`ovriga/solsystemet/stockholm.js`) och i `rost` (`ovriga/rymdlabbet/jattar.js`, sök på `ljud/jattar`).
5. Kör `node skript/test-jattar.cjs` och titta igenom varje film: ingen replik får klippas av.
6. Uppdatera raderna om röster i `docs/so-och-rymd.md` och `docs/specialare-filmer.md`, och ta bort den här filen.
