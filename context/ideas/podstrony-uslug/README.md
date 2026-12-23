# Pomysł: osobna podstrona dla każdej usługi

Status: odłożony 2026-12-23 decyzją właściciela projektu. Działał i był sprawdzony, ale klient o niego nie prosił. Przed wdrożeniem potrzebna jest zgoda klienta.

## Na czym polega

- Każda z pięciu usług ma własny adres: `/uslugi/<slug>` i `/en/services/<slug>`, z własnym tytułem, opisem i wpisem w mapie strony.
- `/uslugi` staje się przeglądem: pięć dużych kart ze zdjęciem, zakresem prac, parkiem maszynowym i telefonem serwisu (`uslugi-komputer.jpg`, `uslugi-telefon.jpg`).
- Menu, wyszukiwarka i przełącznik języka prowadzą do podstron, a dawne linki `/uslugi#…` są na nie przekierowywane.
- Teksty są te same co dziś, nic nie zostało dopisane.

## Po co

Google ocenia każdy adres osobno. Dziś pięć różnych usług dzieli jeden tytuł i jeden opis, więc strona słabiej odpowiada na konkretne zapytania, np. o obróbkę CNC albo remont urządzeń chłodniczych. Osobny adres można też podać w reklamie lub ofercie.

## O czym pamiętać

- Pierwsza wersja przeglądu, z samymi krótkimi zapowiedziami, za dużo traciła. Zostały duże karty.
- `Usługi spawalnicze` mają jeden akapit i brak zdjęcia. Przed wdrożeniem warto poprosić klienta o więcej treści.

## Jak przywrócić kod

`kod.patch` zawiera pełną zmianę względem kodu z 2026-12-23. Z głównego katalogu projektu:

```bash
git apply --3way context/ideas/podstrony-uslug/kod.patch
```

Po późniejszych zmianach w tych plikach część trzeba będzie nanieść ręcznie. Potem zaktualizować opisy `/uslugi` w `context/`.
