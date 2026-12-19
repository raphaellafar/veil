# Portfel BNB Chain dla Firefoksa z ochroną ruchu przez Nym

**Specyfikacja konkursowa v1.0 · 19 grudnia 2026 · BNB Privacy Hackathon**

Kategoria [Nym - Network Privacy for Wallets, Apps and Agents](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon). Termin zgłoszeń według harmonogramu HackQuest przypada 15 stycznia 2027 r. Przed wysłaniem sprawdzić godzinę i strefę czasową w formularzu.

## 1. Co jury ma móc sprawdzić

Użytkownik instaluje rozszerzenie w Firefoksie, otwiera konto testowe, sprawdza saldo, wysyła token BEP-20 i widzi potwierdzenie. Wszystkie zapytania portfela do węzła BNB Smart Chain (BSC) przechodzą przez Nym. Po odcięciu mixnetu portfel zatrzymuje komunikację. Juror może sam powtórzyć test i sprawdzić, czy portfel próbował połączyć się bezpośrednio z węzłem.

**Jedyna platforma konkursowa to Firefox Desktop.** Organizator wymienia portfel BSC kierujący zapytania RPC przez Nym jako przykład poprawnego zgłoszenia. W opisie kategorii nie wymaga kilku klientów ani publikacji w sklepie. Wymaga strony produktu. Dla rozszerzenia proponujemy stronę z paczką, instrukcją instalacji i wynikami testów. Strona nie uczestniczy w działaniu portfela.

**Wyróżnik produktu** to możliwość sprawdzenia konkretnej operacji od kliknięcia do potwierdzenia w łańcuchu, a następnie powtórzenia tej samej próby z odłączonym Nym. Sam zielony wskaźnik połączenia nie dowodzi, którędy przeszły zapytania.

## 2. Oficjalna punktacja i proponowane dowody

Wagi i przedmiot oceny pochodzą z [regulaminu na HackQuest](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon). Dwie ostatnie kolumny opisują nasz plan realizacji. Organizator nie określa punktów za poszczególne funkcje portfela.

| Kryterium Nym | Waga | Co zaimplementować | Co pokazać jury |
|---|---:|---|---|
| Pokrycie ruchu przez mixnet | 30% | Jeden moduł obsługujący wszystkie żądania RPC. Każdy wyjątek ma określony cel | Spis połączeń, zapis obserwacji sieci i test awarii |
| Raport routingu | 25% | Pomiar IP, kontrola obejścia, pomiary czasu tych samych operacji dwiema drogami | Raport z wynikami, skrypt do powtórzenia i zanonimizowane dane |
| Pełne działanie na BNB Chain | 25% | Odczyt salda, przygotowanie, podpis lokalny, wysyłka i potwierdzenie | Działające rozszerzenie, identyfikator transakcji i zmiana salda |
| Wykorzystanie technologii BNB | 20% | BSC JSON-RPC, natywne BNB, kontrakt BEP-20 i interpretacja zdarzenia Transfer | Adres kontraktu, sieć, wywołania, potwierdzenie i zgodność kwot z eksploratorem |

**Wymagany raport** obejmuje każdy przepływ wychodzący i uzasadnienie wyjątków, porównanie IP widzianego przez tę samą usługę, wykrycie lub zablokowanie obejścia oraz porównanie opóźnień minimum trzech rzeczywistych przepływów z Nym i bez Nym. Cztery wymagane linki zgłoszenia opisano w sekcji 8.

Pozostałe wymagania techniczne poniżej stanowią propozycję zespołu. Nie ma gwarancji konkretnej punktacji ani wygranej.

## 3. Pierwszy test wykonalności w Firefoksie

Przed pracą nad interfejsem sprawdzić minimalne rozszerzenie na czystym profilu stabilnego Firefoksa. Zapisać wersje Firefoksa, systemu, SDK oraz identyfikator rewizji kodu.

1. Spakować kod SDK, WASM i skrypty robocze lokalnie. Jako pierwszy wariant sprawdzić pakiet `@nymproject/mix-fetch`. Nie pobierać kodu wykonywalnego przy starcie.
2. Uruchomić portfel w osobnej karcie rozszerzenia. Utrzymywać tam połączenie przez czas sesji. Dzięki temu zamknięcie małego okna paska narzędzi nie przerywa operacji.
3. Potwierdzić, że polityka bezpieczeństwa treści (CSP) Firefoksa pozwala uruchomić WASM, proces roboczy i komunikację z bramą Nym. Ustalić rzeczywiście potrzebne uprawnienia. Nie żądać dostępu do wszystkich stron.
4. Wykonać przez mixnet zapytanie do usługi zwracającej źródłowy IP, a następnie `eth_chainId` i `eth_getBalance` do rzeczywistego RPC BSC. Sprawdzić też metodę POST z JSON i obsługę błędu.
5. Zablokować bezpośredni dostęp do docelowego RPC w polityce rozszerzenia. Wykazać, że przez Nym zapytanie nadal działa, a bezpośrednia próba z kontrolowanego testu zostaje zatrzymana.
6. Odłączyć transport, odświeżyć kartę i powtórzyć próbę przed ponownym zestawieniem tunelu. Nie wolno wysłać zapytania bezpośrednio.

**Warunek kontynuacji** - wszystkie sześć kroków działa w zainstalowanym dodatku. Jeżeli SDK wymaga niedozwolonego sposobu uruchomienia procesu roboczego, najpierw sprawdzić wariant z lokalnie spakowanym skryptem zgodnym z daną wersją SDK. Nie rozluźniać globalnie CSP. Działanie na zwykłej stronie nie potwierdza zgodności z rozszerzeniem.

## 4. Zakres obowiązkowy dla zespołu

### Portfel i transakcje

- [ ] Utworzenie konta demonstracyjnego i przywrócenie testowej frazy BIP39 z udokumentowaną ścieżką wyprowadzania adresu. W interfejsie ostrzeżenie przed użyciem prawdziwych środków.
- [ ] Lokalnie szyfrowany magazyn, blokowanie po bezczynności i podpis przy użyciu utrzymywanych bibliotek. Fraza, hasło i klucze nigdy nie trafiają do logów, raportów ani usług sieciowych.
- [ ] Domyślnie BSC Testnet. Sprawdzenie identyfikatora sieci przed operacją i odrzucenie odpowiedzi z innej sieci. Opis Nym nie wskazuje obowiązkowego mainnetu. Przed zgłoszeniem ponownie sprawdzić ten zapis.
- [ ] Odczyt salda BNB oraz salda i liczby miejsc dziesiętnych wybranego tokena BEP-20. Obliczenia kwot w jednostkach całkowitych. Identyfikacja tokena przez sieć i adres kontraktu.
- [ ] Wysyłka BNB i BEP-20. Przed podpisem pokazać sieć, odbiorcę, kwotę, adres kontraktu dla tokena oraz szacowaną opłatę w BNB. Odrzucać niepoprawne adresy i brak środków na opłatę.
- [ ] Po wysłaniu pokazać skrót transakcji, następnie potwierdzenie lub błąd. Dla BEP-20 sprawdzić zdarzenie Transfer z właściwego kontraktu, strony i kwotę oraz ponownie pobrać saldo.
- [ ] Po utracie odpowiedzi podczas wysyłki pokazać stan „Wynik nieznany”. Zachować lokalnie skrót podpisanej transakcji. Po powrocie Nym sprawdzić jej status bez automatycznego podpisywania kolejnego przelewu.

### Ochrona komunikacji

- [ ] Cały ruch aplikacyjny przechodzi przez jeden moduł transportowy. Brak konta producenta, telemetrii, zewnętrznych fontów, zdalnych ikon tokenów, usług kursowych i obowiązkowego serwera projektu.
- [ ] Dozwolone stany połączenia to „Łączenie”, „Gotowe” i „Zablokowane”. Tylko „Gotowe” dopuszcza RPC. Utrata połączenia blokuje także ponowienia i zapytania w tle. Zachowane saldo ma znacznik czasu.
- [ ] Bezpośrednie połączenia SDK ograniczyć do potrzeb uruchomienia i utrzymania Nym. Zweryfikować adresy docelowe WebSocket. Szerokie zezwolenie na WSS w CSP samo nie wyklucza obejścia.
- [ ] Panel diagnostyczny pokazuje stan tunelu, rodzaj operacji, czas, wynik i liczbę zablokowanych prób. Przed wykonaniem kontroli wyświetla „Nie sprawdzono”. Nie pokazuje procentu ochrony wyliczonego z samych udanych żądań.
- [ ] Produkcyjna paczka nie ma przełącznika omijającego Nym. Bezpośrednie pomiary porównawcze wykonuje osobne narzędzie testowe bez dostępu do kluczy.

**Granice ochrony.** Operator RPC nadal otrzymuje adresy i parametry zapytań. Może je ze sobą powiązać. Transfery pozostają publiczne. Brama wejściowa widzi połączenie klienta. Rozszerzenie nie chroni ruchu innych kart, odwiedzonych stron ani eksploratora otwartego poza portfelem. Wyjaśnić to w interfejsie przed otwarciem linku zewnętrznego.

## 5. Raport routingu do oddania jury

W repozytorium umieścić plik `ROUTING_REPORT.md`. Poniższe tabele są wzorem do uzupełnienia rzeczywistymi obserwacjami. Nie są wynikami testów.

### A. Inwentaryzacja ruchu

| Przepływ | Oczekiwana trasa | Uzasadnienie lub kontrola |
|---|---|---|
| Pobranie topologii Nym | Bezpośrednio przez HTTPS, jeśli wymaga tego SDK | Uruchomienie przed wyborem bramy. Podać faktyczny host i częstotliwość |
| Połączenie z bramą wejściową | Bezpośrednie WSS do bramy | Transport pakietów Nym. Zidentyfikować bramę w obserwacji |
| Sieć, saldo, nonce, gas, odczyt kontraktu | Nym | Sporządzić wykaz każdej metody RPC i dołączyć dowód trasy |
| Publikacja transakcji i sprawdzanie potwierdzenia | Nym | Uwzględnić wszystkie ponowienia i odpytywanie w tle |
| Sprawdzenie IP | Nym w dodatku, bezpośrednio tylko w narzędziu kontrolnym | Ten sam serwer pomiarowy i to samo środowisko |
| Inne połączenia, DNS i ruch przeglądarki | Ustalić w pomiarze | Porównać czysty profil bez dodatku i z dodatkiem. Wyjaśnić każde odstępstwo |

Dla każdej pozycji zapisać źródło żądania, cel, protokół, moment uruchomienia, rzeczywistą trasę i dowód. Oddzielić ruch Firefoksa od ruchu dodatku. Sprawdzić, czy nazwa docelowego RPC nie jest lokalnie rozwiązywana poza tunelem. Brak widocznych pakietów DNS przy szyfrowanym DNS nie wystarcza do uznania testu za zaliczony.

### B. IP i próba obejścia

Z tego samego stanowiska wykonać dwa pomiary tej samej usługi echo. Porównać adres bezpośredni z adresem wyjścia Nym. W raporcie publicznym zamaskować prywatne dane stanowiska, podać wynik porównania i procedurę odtworzenia. Różne IP potwierdzają trasę konkretnej próby. Pozostałe przepływy sprawdzić niezależnie.

W kontrolowanym teście zainicjować bezpośrednie żądanie z pominięciem adaptera. Pokazać komunikat blokady i niezależną obserwację sieci. Następnie odciąć Nym przy nadal dostępnym internecie. Zwykłe wyłączenie internetu uniemożliwia wykazanie, czy portfel próbowałby użyć drogi bezpośredniej.

### C. Opóźnienia

Wewnętrzny cel to 20 prób na wariant dla każdej operacji. Używać tego samego RPC, parametrów i stanowiska. Przeplatać warianty. Osobno zmierzyć czas uruchomienia tunelu. Uwzględnić błędy i przekroczenia limitu czasu. Nie rozgłaszać powtórnie transakcji w celu porównania.

| Operacja | Bez Nym, mediana / p95 w ms | Nym, mediana / p95 w ms | Udane / wszystkie dla obu tras |
|---|---|---|---|
| Saldo BNB przez eth_getBalance | - | - | - |
| Saldo BEP-20 przez eth_call z balanceOf | - | - | - |
| Oszacowanie opłaty przez eth_estimateGas | - | - | - |
| Odczyt potwierdzenia przez eth_getTransactionReceipt | - | - | - |

Dołączyć surowe czasy bez sekretów, wersje oprogramowania, datę, nazwę sieci i instrukcję odtworzenia. Wyjaśnić zauważalne opóźnienia i pokazać użytkownikowi postęp oczekiwania.

## 6. Testy odbiorcze przed zgłoszeniem

| Próba | Warunek zaliczenia |
|---|---|
| Start z niedostępnym Nym | Brak zapytań do RPC mimo dostępności internetu |
| Odświeżenie salda po zerwaniu tunelu | Widoczna blokada, brak bezpośredniego ruchu i brak udawanego odświeżenia |
| Niedostępny RPC przy działającym Nym | Czytelny błąd, brak automatycznego połączenia poza Nym |
| Zamknięcie karty, restart i ponowne otwarcie | Portfel zablokowany, ruch RPC czeka na gotowość nowej sesji |
| Błędna sieć lub anulowanie podpisu | Brak rozgłoszenia transakcji |
| Transfer BNB i osobno BEP-20 | Dwa sprawdzalne potwierdzenia, zgodne salda i opłaty |
| Utrata połączenia po wysyłce | Odzyskanie statusu po skrócie bez podwójnego przelewu |
| Kontrola eksportu | Brak fraz, kluczy, haseł, parametrów podpisu i pełnych żądań |
| Powtórzenie przez niezależną osobę | Instalacja, transfer i test awarii na podstawie samego README |

Blokadą wydania jest niewyjaśnione połączenie bezpośrednie dodatku, ujawnienie sekretu, niepowtarzalny transfer lub brak któregokolwiek obowiązkowego elementu raportu.

## 7. Scenariusz filmu i prezentacji na żywo

Proponowana długość filmu wynosi około trzech minut. To decyzja redakcyjna.

1. **0:00–0:25** - pokazać problem ujawniania IP operatorowi RPC i krótko wyjaśnić, co wciąż widać publicznie.
2. **0:25–0:55** - otworzyć rozszerzenie w Firefoksie, pokazać zestawienie tunelu i porównanie IP z narzędzia kontrolnego.
3. **0:55–1:45** - sprawdzić saldo, wysłać token BEP-20, pokazać opłatę w BNB, potwierdzenie i zmianę salda. Przy montażu oznaczyć skrócony czas oczekiwania.
4. **1:45–2:25** - odciąć wyłącznie Nym i ponowić odczyt. Pokazać blokadę oraz niezależny zapis ruchu. Przywrócić Nym i powtórzyć odczyt z sukcesem.
5. **2:25–3:00** - pokazać wyniki pomiarów, wykaz wyjątków i miejsce w repozytorium, z którego juror odtworzy test.

## 8. Pakiet zgłoszeniowy

**Cztery linki wymagane przez HackQuest**

- [ ] Kod projektu. Proponowane publiczne repozytorium z oznaczoną wersją, instrukcją budowania, raportem i testami.
- [ ] Strona aplikacji. Bezpośredni dostęp do paczki, sumy kontrolnej, instrukcji uruchomienia i informacji o ograniczeniach.
- [ ] Publiczny wpis na X przedstawiający produkt.
- [ ] Film prezentujący działanie produktu.

**Dodatki ułatwiające ocenę**

- [ ] W README umieścić na początku tabelę czterech kryteriów z linkami do dowodów, a także sieć, adres testowego kontraktu i skróty demonstracyjnych transakcji.
- [ ] Opisać uzyskanie testowych środków na nowym adresie bez podawania własnej frazy odzyskiwania. Sprawdzić dostępność źródła testowych BNB i tokenów przed nagraniem.
- [ ] Dla instalacji tymczasowej rozpakować paczkę, w Firefoksie otworzyć `about:debugging`, wybrać „Ten Firefox”, załadować tymczasowy dodatek i wskazać `manifest.json`. Po restarcie taka instalacja wymaga ponownego załadowania. Test restartu uwzględnia ten krok.
- [ ] Sprawdzić cztery linki bez logowania na konto autora. Otworzyć stronę projektu na innym profilu i powtórzyć instrukcję od początku.

## 9. Kolejność prac i ograniczenie zakresu

1. **Do 22 grudnia** - potwierdzić działanie SDK, CSP i blokady bezpośredniego RPC w Firefoksie. Zacząć inwentaryzację ruchu.
2. **Do 30 grudnia** - zakończyć pierwszy przelew BNB przez Nym, obsługę konta i kontrolę statusu.
3. **Do 5 stycznia** - domknąć transfer BEP-20, obsługę błędów, panel diagnostyczny i test odcięcia Nym.
4. **Do 10 stycznia** - wykonać niezależne pomiary i opracować raport. Zamrozić zakres funkcjonalny.
5. **Do 14 stycznia** - powtórzyć instalację na czystym profilu, nagrać film, przygotować stronę i wysłać zgłoszenie z zapasem czasu.

W razie opóźnień pominąć rozbudowaną historię, obsługę wielu kont, kursy, integrację z zewnętrznymi dApps i dodatkowe sieci. Zachować kompletny przepływ transakcji, pomiar trzech operacji, demonstrację awarii i wszystkie dowody wymagane przez Nym. Wersja konkursowa pozostaje samodzielnym dodatkiem do Firefoksa.

## Źródła

- [HackQuest - BNB Privacy Hackathon](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon) - wymagania zgłoszenia, harmonogram i sekcja Nym.
- [Nym - planowanie integracji](https://nym.com/docs/developers/integrating) - klasyfikacja ruchu i procedura weryfikacji.
- [Nym - routing w przeglądarce](https://nym.com/docs/developers/browser-routing) - ograniczenia kontroli połączeń, CSP, inicjalizacja i porównanie IP.
- [Nym - mix-fetch](https://nym.com/docs/developers/mix-fetch) - obsługa żądań HTTP przez mixnet.
- [Mozilla - tymczasowa instalacja rozszerzenia](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/) - instrukcja dla osoby oceniającej.
