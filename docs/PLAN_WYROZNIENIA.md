# Jak wyróżnić portfel na hackathonie

Propozycja na 19 grudnia 2026. Zakres pozostaje taki sam jak w [briefie](BNB-Privacy-Hackathon-Nym-Firefox.md). Odbiorcą jest użytkownik Firefoksa, który chce sprawdzić saldo lub wysłać token bez bezpośredniego łączenia portfela z dostawcą RPC. Juror powinien móc zweryfikować tę obietnicę.

## Co zapamięta odbiorca

| Projekt | Co chroni według autorów | Wniosek dla nas |
|---|---|---|
| [PayVeil](https://angsazendova.github.io/payveil/) | Pensje i wypłaty | Veil może sugerować ukrytą kwotę przelewu. |
| [Veil Agent Pay](https://github.com/mumuAP/veil-agent-pay) | Stawki i limity agentów | Warto podpatrzeć krótki test „Who can see what?” dostępny przed płatnością. |
| [WhisperIntent](https://github.com/syk808/whisperintent-bnb) | Intencje wymiany w granicach mandatu agenta | Pokazać równie konkretną regułę działania portfela po awarii. |
| [Darkstop](https://darkstop.pages.dev/) | Parametry zleceń stop-loss i take-profit | Już w nagłówku nazwać ryzyko, które ograniczamy. |
| [AgentPerp Dark Book](https://github.com/azmaintkb/agentperp-dark-book) | Pozycje na rynku perpetuals, opcjonalnie ruch przez Nym | Sama integracja Nym nie wyróżnia. Pokazać wynik testu awarii. |

Porównanie deklaracji ze stron i README. Nie testowano działania konkurencyjnych aplikacji. Kolory z CSS PayVeil i Darkstop wskazują na obecność złotych akcentów. Nasza zieleń na jasnym tle już daje odrębny kierunek. Bez pełnego porównania ekranów nie ma podstaw, żeby uznać całą identyfikację za zbyt podobną.

## P0 · Najpierw zmień pierwsze 15 sekund

1. Robocza nazwa **RouteLatch**. Route opisuje trasę, Latch sugeruje blokadę po utracie połączenia. Alternatywa **Hopmark** lepiej pasuje do motywu zapisu trasy, słabiej komunikuje zabezpieczenie. Przed wyborem sprawdzić kolizje w wyszukiwarkach, GitHub, Firefox Add-ons i bazach znaków. Do tego czasu zostawić adres strony, repozytorium i paczkę bez zmian.
2. W [stronie](../site/index.html) zastąpić statyczny zrzut w pierwszym widoku krótkim odtworzeniem testu. Zachować zrzut przy instrukcji instalacji. Proponowana treść po angielsku zgodnie z interfejsem.

> Firefox wallet · BSC Testnet<br>
> **No Nym connection? No RPC requests.**<br>
> Wallet requests travel through Nym. If the connection drops, the wallet blocks new requests. Transfers remain public on BSC.<br>
> **Replay the outage test** · Download for Firefox

3. Odtworzenie działa lokalnie na stronie, bez połączeń RPC, instalacji i środków. Widoczny podpis „Recorded Firefox ESR test · 19 Dec 2026”. Trzy ręcznie przełączane klatki z [raportu](../ROUTING_REPORT.md#external-gateway-failure-and-packet-capture--19-december-2026).

| Stan | Widok | Co potwierdza |
|---|---|---|
| Connected | Firefox ━ Nym ━ BSC RPC · Balance updated | Odczyt przed awarią |
| Gateway cut | Firefox ━ ×   Nym ┄ BSC RPC · TCP 9001 cut at 27 s | Odcięcie połączenia z bramą w kontenerze |
| Refresh twice | 2 blocked · Balance timestamp unchanged | Obie próby zablokowane. Osobny test po przechwyceniu ruchu potwierdził dostępność RPC przy aktywnej regule. |

Pod wynikiem umieścić linki do logu, profilu kontrolnego i poleceń reprodukcji. Pokazać zakres obserwacji. W tej próbie nie zaobserwowano lokalnego DNS ani bezpośredniego połączenia do RPC. Nie deklarować braku wszelkich wycieków.

**Odbiór** — po 15 sekundach co najmniej 4 z 5 nowych osób potrafią powiedzieć, co dzieje się po utracie Nym i czy kwota jest publiczna. To proponowany test, jeszcze nieprzeprowadzony.

## P1 · Przenieś ten sam pomysł do portfela

- W [interfejsie](../src/index.html) wykorzystać istniejący diagram i licznik z [app.js](../src/app.js). Nad saldem pokazać stan trasy. Po rozłączeniu przerwać linię, oznaczyć saldo „Last known balance” z godziną i zaoferować „Try refresh” oraz instrukcję ponownego połączenia przez przeładowanie. Nie przeładowywać automatycznie.
- Zamiast fali na karcie salda i litery V użyć jednej linii ze stykiem otwartym lub zamkniętym. Zachować ciemną zieleń i papierowe tło. Bursztyn, przerwa w linii i tekst „Blocked” sygnalizują blokadę. Czasy i metody RPC zapisać krojem o stałej szerokości. Na telefonie widok strony ma zachować kolejność kroków. Obsłużyć klawiaturę i ograniczenie ruchu.
- Przy każdym odświeżeniu grupować metody RPC pod jednym nagłówkiem „Refresh balance”. Rozwinąć szczegóły na żądanie. Rozróżnić liczbę operacji użytkownika i zablokowanych wywołań RPC. Nie zapisywać dodatkowo IP, adresów ani parametrów.
- Przed zatwierdzeniem pokazać „Public on BSC · sender, recipient, amount”. W rozwinięciu opisać widoczność IP dla bramy, parametrów dla RPC, bezpośrednie pobranie topologii i zwykłe połączenie przy otwarciu eksploratora. Check IP sprawdza tylko usługę echo.
- Test akceptacyjny bez środków w utworzonym portfelu testowym — Connect → Refresh → Disconnect → Refresh. Licznik rośnie, czas salda bez zmian, stan blokady dostępny dla czytnika ekranu. To ręczne rozłączenie. Osobno pokazać awarię z P0. Przy utracie połączenia po wysłaniu zachować ścieżkę Check receipt i ostrzeżenie o możliwym rozliczeniu.

## P0 przed zgłoszeniem · Powiąż dowody z wydaniem

Według lokalnego README routing i raport dają łącznie 55% oceny. Zarezerwować czas przed zmianami kosmetycznymi.

- [ ] Zbudować wersję kandydującą, zapisać commit, SHA-256 ZIP i środowisko. Powtórzyć testy z README i raportu. Oddzielić wyniki sondy, wersji z dołączonym scenariuszem automatyzacji i właściwej paczki. Test pakietów ESR nie obejmował trzech transferów.
- [ ] Powtórzyć porównanie IP i opóźnień. Dla każdej metody podać medianę, p95, liczebność, błędy i osobno koszt startu. Wstępny odczyt salda miał medianę 61 ms bez Nym i 602 ms przez Nym przy różnych klientach HTTP. Nie przedstawiać różnicy jako czystego kosztu mixnetu. Bezpośrednie porównanie wykonywać wyłącznie w osobnym środowisku testowym.
- [ ] W demo zacząć od awarii, następnie pokazać udany transfer tBNB, wrap i WBNB z odnośnikami do potwierdzeń. Oznaczyć cięcia czasu i automatyzację. Po wyborze nazwy zsynchronizować manifest, UI, README, stronę, film, napisy, paczkę, sumę kontrolną i formularz. Zachować historyczne nazwy w surowych dowodach.
- [ ] Sprawdzić cztery linki z sekcji 8 briefu w czystym profilu. Uruchomić instalację z pobranej paczki.

Jeśli czasu wystarczy na jedną zmianę prezentacji, użyć trzech statycznych klatek P0 i odnośnika do testu. Odłożyć rozbudowę historii, nowe sieci, agentów i ukrywanie kwot.
