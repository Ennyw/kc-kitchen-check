/* ================= staff languages =================
   Many kitchen teams read Polish, Romanian, Portuguese or Spanish more easily than English. Each person can have
   their own language (Settings › Site): when they sign in, the screens they use on the line switch to it.
   Records, reports and the inspector pack always stay in English, because inspectors and head office read those.
   How: after every change to the page, text that exactly matches a known English phrase (or one of the patterns
   below) is swapped for the translation. Nothing is translated that isn't listed, so anything new stays English
   rather than breaking. Translations are a first draft: corrections from native speakers are welcome. */
const LANGS=[['en','English'],['pl','Polski'],['ro','Română'],['pt','Português'],['es','Español']];
const LI={pl:0,ro:1,pt:2,es:3};
const T_WORDS={
  // navigation
  'Daily':['Codziennie','Zilnic','Diário','Diario'],'Today':['Dziś','Azi','Hoje','Hoy'],'Temps':['Temperatury','Temperaturi','Temperaturas','Temperaturas'],
  'Probe':['Sonda','Sondă','Sonda','Sonda'],'Rotisserie':['Rożen','Rotisor','Rotisserie','Asador'],'Checks':['Kontrole','Verificări','Verificações','Controles'],
  'Stock':['Zapasy','Stoc','Stock','Existencias'],'Order':['Zamówienie','Comandă','Encomenda','Pedido'],'Goods in':['Dostawy','Recepție marfă','Receção','Recepción'],
  'Wastage':['Straty','Pierderi','Desperdício','Mermas'],'Admin':['Administracja','Administrare','Administração','Administración'],'Records':['Zapisy','Înregistrări','Registos','Registros'],
  'Food safety':['Bezpieczeństwo żywności','Siguranța alimentelor','Segurança alimentar','Seguridad alimentaria'],'Settings':['Ustawienia','Setări','Definições','Ajustes'],
  'Switch':['Zmień','Schimbă','Trocar','Cambiar'],'Switch user':['Zmień osobę','Schimbă persoana','Trocar de pessoa','Cambiar de persona'],
  'Tell KC what happened…':['Powiedz KC, co się stało…','Spune-i lui KC ce s-a întâmplat…','Diga ao KC o que aconteceu…','Dile a KC qué pasó…'],
  // Today
  'Checks done today':['Kontrole wykonane dziś','Verificări făcute azi','Verificações feitas hoje','Controles hechos hoy'],
  'Temps in range':['Temperatury w normie','Temperaturi în limite','Temperaturas dentro do limite','Temperaturas en rango'],
  'Records today':['Zapisy dziś','Înregistrări azi','Registos de hoje','Registros de hoy'],'All sealed':['Wszystko zabezpieczone','Toate sigilate','Tudo selado','Todo sellado'],
  'Start':['Start','Începe','Começar','Empezar'],'Fridge round':['Obchód lodówek','Turul frigiderelor','Ronda dos frigoríficos','Ronda de neveras'],
  'All done':['Wszystko zrobione','Totul gata','Tudo feito','Todo hecho'],'Salad bar':['Bar sałatkowy','Bar de salate','Bar de saladas','Barra de ensaladas'],
  'Grill probes':['Pomiary z grilla','Sondări grill','Sondas do grelhador','Sondas de plancha'],'Cooling':['Schładzanie','Răcire','Arrefecimento','Enfriamiento'],
  'Start a 90-min timer':['Uruchom minutnik 90 min','Pornește un temporizator de 90 min','Iniciar temporizador de 90 min','Iniciar temporizador de 90 min'],
  'Check & sign':['Sprawdź i podpisz','Verifică și semnează','Verificar e assinar','Revisar y firmar'],
  'Today’s checks':['Dzisiejsze kontrole','Verificările de azi','Verificações de hoje','Controles de hoy'],
  'Probe calibration (weekly)':['Kalibracja sondy (co tydzień)','Calibrarea sondei (săptămânal)','Calibração da sonda (semanal)','Calibración de la sonda (semanal)'],
  'Closing checks':['Kontrole na zamknięcie','Verificări la închidere','Verificações de fecho','Controles de cierre'],
  'Opening checks':['Kontrole na otwarcie','Verificări la deschidere','Verificações de abertura','Controles de apertura'],
  'Daily cleaning':['Codzienne sprzątanie','Curățenie zilnică','Limpeza diária','Limpieza diaria'],
  'Weekly deep clean':['Cotygodniowe gruntowne sprzątanie','Curățenie generală săptămânală','Limpeza profunda semanal','Limpieza a fondo semanal'],
  'All units logged':['Wszystkie urządzenia zapisane','Toate unitățile înregistrate','Todas as unidades registadas','Todas las unidades registradas'],
  'All items probed':['Wszystko zmierzone','Toate produsele sondate','Todos os itens medidos','Todos los productos medidos'],
  'Every grill item probed this service':['Każda pozycja z grilla zmierzona w tym serwisie','Toate produsele de pe grill sondate în acest serviciu','Todos os itens do grelhador medidos neste serviço','Todos los productos de la plancha medidos en este servicio'],
  'Just logged':['Właśnie zapisane','Tocmai înregistrat','Acabado de registar','Recién registrado'],'All records':['Wszystkie zapisy','Toate înregistrările','Todos os registos','Todos los registros'],
  'Show me around':['Oprowadź mnie','Arată-mi aplicația','Mostrar a aplicação','Enséñame la app'],
  'Data stays on this device':['Dane zostają na tym urządzeniu','Datele rămân pe acest dispozitiv','Os dados ficam neste dispositivo','Los datos se quedan en este dispositivo'],
  // results and units
  'Pass':['OK','OK','OK','Correcto'],'Borderline':['Na granicy','La limită','No limite','Al límite'],'Fail':['Błąd','Neconform','Falha','Fallo'],'Logged':['Zapisane','Înregistrat','Registado','Registrado'],
  'Fridge / chiller':['Lodówka / chłodnia','Frigider / cameră frig.','Frigorífico / câmara','Nevera / cámara'],'Chilled display':['Witryna chłodnicza','Vitrină frigorifică','Vitrina refrigerada','Vitrina refrigerada'],
  'Freezer':['Zamrażarka','Congelator','Congelador','Congelador'],'Fridges & freezers':['Lodówki i zamrażarki','Frigidere și congelatoare','Frigoríficos e congeladores','Neveras y congeladores'],
  'Salad bar items':['Produkty z baru sałatkowego','Produse din barul de salate','Itens do bar de saladas','Productos de la barra de ensaladas'],
  'Round done ✓':['Obchód zakończony ✓','Tur terminat ✓','Ronda feita ✓','Ronda hecha ✓'],
  "Today's readings":['Dzisiejsze odczyty','Citirile de azi','Leituras de hoje','Lecturas de hoy'],
  'Every fridge and freezer is done for this check':['Wszystkie lodówki i zamrażarki sprawdzone','Toate frigiderele și congelatoarele sunt verificate','Todos os frigoríficos e congeladores verificados','Todas las neveras y congeladores revisados'],
  'Target 0–5°C · legal maximum 8°C':['Cel 0–5°C · maksimum prawne 8°C','Țintă 0–5°C · maxim legal 8°C','Alvo 0–5°C · máximo legal 8°C','Objetivo 0–5°C · máximo legal 8°C'],
  'Target −18°C or colder · investigate above −15°C':['Cel −18°C lub zimniej · sprawdź powyżej −15°C','Țintă −18°C sau mai rece · investighează peste −15°C','Alvo −18°C ou menos · investigar acima de −15°C','Objetivo −18°C o menos · revisar por encima de −15°C'],
  'Core temperature must reach 75°C or above':['Temperatura w środku musi osiągnąć co najmniej 75°C','Temperatura la miez trebuie să ajungă la 75°C sau mai mult','A temperatura no centro tem de chegar a 75°C ou mais','La temperatura interna debe llegar a 75°C o más'],
  'Hot-held food must stay at 63°C or above':['Jedzenie trzymane na ciepło: co najmniej 63°C','Mâncarea ținută la cald: minim 63°C','Comida mantida quente: 63°C ou mais','Comida mantenida caliente: 63°C o más'],
  'Must be 8°C or below within 90 minutes of cooking':['Maks. 8°C w ciągu 90 minut od ugotowania','Maxim 8°C în 90 de minute de la gătire','8°C ou menos até 90 minutos depois de cozinhar','8°C o menos en 90 minutos tras cocinar'],
  'Reheat once only, to 75°C or above':['Odgrzewaj tylko raz, do co najmniej 75°C','Reîncălzește o singură dată, la minim 75°C','Reaquecer só uma vez, a 75°C ou mais','Recalentar solo una vez, a 75°C o más'],
  'Dishwasher final rinse 82°C or above':['Ostatnie płukanie w zmywarce co najmniej 82°C','Clătirea finală la mașina de vase minim 82°C','Enxaguamento final da máquina 82°C ou mais','Aclarado final del lavavajillas 82°C o más'],
  'Chilled deliveries 8°C or below (target 5°C)':['Dostawy chłodzone maks. 8°C (cel 5°C)','Livrări refrigerate maxim 8°C (țintă 5°C)','Entregas refrigeradas até 8°C (alvo 5°C)','Entregas refrigeradas hasta 8°C (objetivo 5°C)'],
  'Frozen deliveries −15°C or colder (target −18°C)':['Dostawy mrożone −15°C lub zimniej (cel −18°C)','Livrări congelate −15°C sau mai rece (țintă −18°C)','Entregas congeladas −15°C ou menos (alvo −18°C)','Entregas congeladas −15°C o menos (objetivo −18°C)'],
  // probe and cooling
  'Probe food':['Zmierz jedzenie','Sondează mâncarea','Medir a comida','Medir la comida'],'Cooking':['Gotowanie','Gătire','Cozedura','Cocción'],'Reheating':['Odgrzewanie','Reîncălzire','Reaquecimento','Recalentado'],
  'Hot holding':['Trzymanie na ciepło','Menținere la cald','Manutenção a quente','Mantenimiento en caliente'],'Tap to probe':['Dotknij, aby zmierzyć','Atinge pentru a sonda','Toque para medir','Toca para medir'],
  'Probe now':['Zmierz teraz','Sondează acum','Medir agora','Medir ahora'],'+ Other item':['+ Inna pozycja','+ Alt produs','+ Outro item','+ Otro producto'],'Type a name':['Wpisz nazwę','Scrie un nume','Escreva um nome','Escribe un nombre'],
  '+ Start cooling':['+ Rozpocznij schładzanie','+ Începe răcirea','+ Começar arrefecimento','+ Empezar enfriamiento'],'Nothing cooling right now.':['Nic się teraz nie schładza.','Nimic nu se răcește acum.','Nada a arrefecer agora.','Nada enfriándose ahora.'],
  'Weekly probe calibration':['Cotygodniowa kalibracja sondy','Calibrarea săptămânală a sondei','Calibração semanal da sonda','Calibración semanal de la sonda'],'Calibrate probe':['Kalibruj sondę','Calibrează sonda','Calibrar a sonda','Calibrar la sonda'],
  'Hold check':['Kontrola ciepła','Verificare menținere','Verificação de manutenção','Control de mantenimiento'],'Sold out':['Wyprzedane','Epuizat','Esgotado','Agotado'],'Discard':['Wyrzuć','Aruncă','Deitar fora','Desechar'],
  'Probe core temp':['Zmierz temperaturę w środku','Sondează temperatura la miez','Medir temperatura no centro','Medir temperatura interna'],'+ Load new batch':['+ Załaduj nową partię','+ Încarcă un lot nou','+ Carregar novo lote','+ Cargar nuevo lote'],
  // checklists
  'Tap ✓ or ✗ for each line, then sign off':['Zaznacz ✓ lub ✗ przy każdej linii, potem podpisz','Apasă ✓ sau ✗ la fiecare rând, apoi semnează','Toque ✓ ou ✗ em cada linha e depois assine','Toca ✓ o ✗ en cada línea y luego firma'],
  'Mark all OK':['Wszystko OK','Marchează tot OK','Marcar tudo OK','Marcar todo OK'],'Yes':['Tak','Da','Sim','Sí'],'No':['Nie','Nu','Não','No'],'Labels':['Etykiety','Etichete','Etiquetas','Etiquetas'],
  'Fridges, chillers & freezers running at correct temperature':['Lodówki, chłodnie i zamrażarki działają w prawidłowej temperaturze','Frigiderele, camerele frigorifice și congelatoarele merg la temperatura corectă','Frigoríficos, câmaras e congeladores à temperatura correta','Neveras, cámaras y congeladores a la temperatura correcta'],
  'Cooking & hot-holding equipment working (grill, fryers, ovens, hot cupboards)':['Sprzęt do gotowania i trzymania na ciepło działa (grill, frytownice, piece, szafy grzewcze)','Echipamentele de gătit și de menținere la cald funcționează (grill, friteuze, cuptoare, dulapuri calde)','Equipamento de cozinhar e manter quente a funcionar (grelhador, fritadeiras, fornos, estufas)','Equipos de cocción y mantenimiento en caliente funcionando (plancha, freidoras, hornos, armarios calientes)'],
  'Hand-wash basins stocked: hot water, soap, paper towels':['Umywalki do rąk zaopatrzone: ciepła woda, mydło, ręczniki papierowe','Chiuvetele de spălat pe mâini au apă caldă, săpun, prosoape de hârtie','Lavatórios de mãos com água quente, sabão e toalhas de papel','Lavamanos con agua caliente, jabón y papel'],
  'Sanitiser in date and made up to the right dilution':['Środek dezynfekujący ważny i właściwie rozcieńczony','Dezinfectantul este în termen și diluat corect','Desinfetante dentro da validade e bem diluído','Desinfectante en fecha y bien diluido'],
  'Probe thermometer present, clean & working; probe wipes stocked':['Termometr z sondą jest, czysty i działa; chusteczki do sondy są','Termometrul cu sondă e prezent, curat și funcționează; există șervețele pentru sondă','Termómetro presente, limpo e a funcionar; toalhetes da sonda disponíveis','Termómetro presente, limpio y funcionando; toallitas para la sonda disponibles'],
  'Prep areas, boards & utensils clean; colour-coded boards in place':['Strefy przygotowania, deski i narzędzia czyste; kolorowe deski na miejscu','Zonele de preparare, tocătoarele și ustensilele curate; tocătoarele colorate la locul lor','Zonas de preparação, tábuas e utensílios limpos; tábuas por cores no lugar','Zonas de preparación, tablas y utensilios limpios; tablas por colores en su sitio'],
  'No signs of pests (droppings, gnaw marks, insects)':['Brak śladów szkodników (odchody, ślady gryzienia, owady)','Niciun semn de dăunători (excremente, urme de roadere, insecte)','Sem sinais de pragas (excrementos, roeduras, insetos)','Sin señales de plagas (excrementos, roeduras, insectos)'],
  'All staff fit for work (no sickness or diarrhoea in last 48h) and in clean uniform':['Wszyscy zdolni do pracy (bez wymiotów i biegunki w ostatnich 48 h) i w czystym stroju','Tot personalul apt de muncă (fără vărsături sau diaree în ultimele 48 h) și în uniformă curată','Todos aptos para trabalhar (sem vómitos ou diarreia nas últimas 48 h) e com farda limpa','Todo el personal apto (sin vómitos ni diarrea en las últimas 48 h) y con uniforme limpio'],
  "Allergen information up to date for today's menu & specials":['Informacja o alergenach aktualna dla dzisiejszego menu i dań dnia','Informațiile despre alergeni actualizate pentru meniul și specialitățile de azi','Informação de alergénios atualizada para o menu e pratos do dia','Información de alérgenos actualizada para el menú y los platos del día'],
  'Dishwasher final rinse temperature':['Temperatura ostatniego płukania w zmywarce','Temperatura clătirii finale la mașina de vase','Temperatura do enxaguamento final da máquina','Temperatura del aclarado final del lavavajillas'],
  'Grill & flat-top degreased':['Grill i płyta odtłuszczone','Grill-ul și plita degresate','Grelhador e chapa desengordurados','Parrilla y plancha desengrasadas'],
  'Fryer oil checked; filtered or changed as needed':['Olej we frytownicy sprawdzony; przefiltrowany lub wymieniony','Uleiul din friteuză verificat; filtrat sau schimbat după caz','Óleo da fritadeira verificado; filtrado ou mudado se preciso','Aceite de la freidora revisado; filtrado o cambiado si hace falta'],
  'Extraction canopy filters wiped':['Filtry okapu wytarte','Filtrele hotei șterse','Filtros do exaustor limpos','Filtros de la campana limpiados'],
  'Microwave & combi oven interiors cleaned':['Wnętrza mikrofalówki i pieca konwekcyjno-parowego umyte','Interiorul microundelor și cuptorului combi curățat','Interior do micro-ondas e do forno combinado limpo','Interior del microondas y del horno mixto limpio'],
  'Sinks & taps cleaned and descaled':['Zlewy i krany umyte i odkamienione','Chiuvetele și robinetele curățate și decalcifiate','Lava-loiças e torneiras limpos e sem calcário','Fregaderos y grifos limpios y sin cal'],
  'Fridge door seals & handles sanitised':['Uszczelki i uchwyty lodówek zdezynfekowane','Garniturile și mânerele frigiderelor dezinfectate','Borrachas e puxadores dos frigoríficos desinfetados','Juntas y tiradores de las neveras desinfectados'],
  'Rotisserie spits, glass & drip trays cleaned':['Rożny, szyba i tace ociekowe umyte','Frigările, geamul și tăvile de scurgere curățate','Espetos, vidro e tabuleiros de gordura limpos','Espetos, cristal y bandejas de goteo limpios'],
  'Food past use-by or unlabelled removed and discarded':['Jedzenie po terminie lub bez etykiety usunięte i wyrzucone','Mâncarea expirată sau fără etichetă scoasă și aruncată','Comida fora de prazo ou sem etiqueta retirada e deitada fora','Comida caducada o sin etiqueta retirada y desechada'],
  'All food covered, labelled (day dots) and stored correctly':['Całe jedzenie przykryte, oznaczone (kropki dni) i dobrze przechowywane','Toată mâncarea acoperită, etichetată (buline zilnice) și depozitată corect','Toda a comida tapada, etiquetada (cores do dia) e bem guardada','Toda la comida tapada, etiquetada (puntos del día) y bien guardada'],
  'Raw meat stored below ready-to-eat food':['Surowe mięso pod jedzeniem gotowym do spożycia','Carnea crudă depozitată sub mâncarea gata de consum','Carne crua guardada por baixo da comida pronta a comer','Carne cruda guardada debajo de la comida lista para comer'],
  'Hot-held food discarded or cooled within 90 minutes':['Jedzenie z podgrzewania wyrzucone lub schłodzone w 90 minut','Mâncarea ținută la cald aruncată sau răcită în 90 de minute','Comida mantida quente deitada fora ou arrefecida em 90 minutos','Comida mantenida caliente desechada o enfriada en 90 minutos'],
  'Rotisserie emptied, cleaned & drip trays emptied':['Rożen opróżniony, umyty, tace ociekowe opróżnione','Rotisorul golit, curățat și tăvile de scurgere golite','Rotisserie vazia, limpa e tabuleiros esvaziados','Asador vaciado, limpio y bandejas de goteo vaciadas'],
  'Work surfaces & equipment cleaned and sanitised':['Blaty i sprzęt umyte i zdezynfekowane','Suprafețele de lucru și echipamentele curățate și dezinfectate','Bancadas e equipamento limpos e desinfetados','Superficies y equipos limpios y desinfectados'],
  'Floors swept & mopped; bins emptied':['Podłogi zamiecione i umyte; kosze opróżnione','Podelele măturate și spălate; coșurile golite','Chão varrido e lavado; caixotes despejados','Suelos barridos y fregados; cubos vaciados'],
  'Dirty cloths sent to laundry; fresh cloths stocked':['Brudne ścierki do prania; czyste ścierki są','Lavetele murdare trimise la spălat; lavete curate puse','Panos sujos para lavar; panos limpos disponíveis','Trapos sucios a lavar; trapos limpios disponibles'],
  'Fridge & freezer doors closed and sealed':['Drzwi lodówek i zamrażarek zamknięte i szczelne','Ușile frigiderelor și congelatoarelor închise etanș','Portas dos frigoríficos e congeladores fechadas e vedadas','Puertas de neveras y congeladores cerradas y selladas'],
  'Waste recorded':['Straty zapisane','Pierderile înregistrate','Desperdício registado','Mermas registradas'],
  // goods in
  'Supplier':['Dostawca','Furnizor','Fornecedor','Proveedor'],'Chilled item temperature':['Temperatura produktu chłodzonego','Temperatura produsului refrigerat','Temperatura do produto refrigerado','Temperatura del producto refrigerado'],
  'Frozen item temperature':['Temperatura produktu mrożonego','Temperatura produsului congelat','Temperatura do produto congelado','Temperatura del producto congelado'],
  'Delivery checks':['Kontrola dostawy','Verificarea livrării','Verificação da entrega','Control de la entrega'],'All OK':['Wszystko OK','Totul OK','Tudo OK','Todo bien'],
  'Packaging intact and clean':['Opakowania całe i czyste','Ambalaje intacte și curate','Embalagens intactas e limpas','Envases intactos y limpios'],
  'Dates OK with enough shelf life':['Daty OK, wystarczający termin','Datele OK, cu termen suficient','Datas OK com validade suficiente','Fechas bien, con vida útil suficiente'],
  'Van clean and temperature-controlled':['Auto czyste i chłodzone','Duba curată și cu temperatură controlată','Carrinha limpa e refrigerada','Furgoneta limpia y refrigerada'],
  'Items and quantities match the order':['Towary i ilości zgodne z zamówieniem','Produsele și cantitățile corespund comenzii','Artigos e quantidades conferem com a encomenda','Productos y cantidades coinciden con el pedido'],
  'Raw and ready-to-eat food kept apart':['Surowe i gotowe jedzenie osobno','Mâncarea crudă separată de cea gata de consum','Comida crua separada da pronta a comer','Comida cruda separada de la lista para comer'],
  'Notes':['Uwagi','Note','Notas','Notas'],'Accept delivery':['Przyjmij dostawę','Acceptă livrarea','Aceitar entrega','Aceptar entrega'],'Accept with issues':['Przyjmij z uwagami','Acceptă cu probleme','Aceitar com problemas','Aceptar con incidencias'],
  'Reject':['Odrzuć','Respinge','Rejeitar','Rechazar'],'Recent deliveries':['Ostatnie dostawy','Livrări recente','Entregas recentes','Entregas recientes'],
  // wastage
  'Food':['Jedzenie','Mâncare','Comida','Comida'],'Bar':['Bar','Bar','Bar','Bar'],'Failed temp check':['Zła temperatura','Temperatură neconformă','Falhou a temperatura','Temperatura incorrecta'],
  'Over-produced':['Za dużo przygotowane','Produs în exces','Produzido a mais','Producido de más'],'Out of date':['Po terminie','Expirat','Fora de prazo','Caducado'],
  'Dropped / spoiled':['Upuszczone / zepsute','Scăpat / stricat','Caiu / estragou-se','Caído / estropeado'],'Returned by guest':['Zwrócone przez gościa','Returnat de client','Devolvido pelo cliente','Devuelto por el cliente'],
  '+ Something else':['+ Coś innego','+ Altceva','+ Outra coisa','+ Otra cosa'],
  // corrective actions
  'Re-checked in 30 min (door open / recent delivery)':['Sprawdzone ponownie za 30 min (otwarte drzwi / świeża dostawa)','Reverificat în 30 min (ușă deschisă / livrare recentă)','Verificado de novo em 30 min (porta aberta / entrega recente)','Revisado de nuevo en 30 min (puerta abierta / entrega reciente)'],
  'Adjusted thermostat':['Ustawiony termostat','Termostat reglat','Termóstato ajustado','Termostato ajustado'],'Moved food to another unit':['Jedzenie przeniesione do innego urządzenia','Mâncarea mutată în alt frigider','Comida mudada para outra unidade','Comida trasladada a otra unidad'],
  'Discarded high-risk food':['Wyrzucone jedzenie wysokiego ryzyka','Mâncarea cu risc ridicat aruncată','Comida de alto risco deitada fora','Comida de alto riesgo desechada'],'Called engineer':['Wezwany serwisant','Chemat tehnicianul','Chamado o técnico','Llamado el técnico'],
  'Reported to manager':['Zgłoszone kierownikowi','Raportat managerului','Comunicado ao gerente','Comunicado al encargado'],'Discarded':['Wyrzucone','Aruncat','Deitado fora','Desechado'],
  'Continued cooking and re-probed':['Gotowane dalej i zmierzone ponownie','Gătit în continuare și resondat','Continuou a cozinhar e mediu de novo','Se siguió cocinando y se volvió a medir'],
  'Reheated to 75°C+ (once only)':['Odgrzane do 75°C+ (tylko raz)','Reîncălzit la 75°C+ (o singură dată)','Reaquecido a 75°C+ (só uma vez)','Recalentado a 75°C+ (solo una vez)'],
  'Moved to blast chiller':['Przeniesione do schładzarki szokowej','Mutat în răcitorul rapid','Passado para o abatedor','Pasado al abatidor'],'Divided into smaller portions':['Podzielone na mniejsze porcje','Împărțit în porții mai mici','Dividido em porções menores','Dividido en porciones más pequeñas'],
  // common buttons and sign-in
  'Save':['Zapisz','Salvează','Guardar','Guardar'],'Cancel':['Anuluj','Anulează','Cancelar','Cancelar'],'Close':['Zamknij','Închide','Fechar','Cerrar'],'Done':['Gotowe','Gata','Feito','Hecho'],
  'Next':['Dalej','Următorul','Seguinte','Siguiente'],'Back':['Wstecz','Înapoi','Voltar','Atrás'],'Skip':['Pomiń','Sari peste','Saltar','Omitir'],'Confirm':['Potwierdź','Confirmă','Confirmar','Confirmar'],'Undo':['Cofnij','Anulează','Desfazer','Deshacer'],
  'Who’s on shift?':['Kto jest na zmianie?','Cine e de tură?','Quem está de turno?','¿Quién está de turno?'],
  'Every check is signed with your name and the time.':['Każda kontrola jest podpisana Twoim imieniem i godziną.','Fiecare verificare e semnată cu numele tău și ora.','Cada verificação fica assinada com o seu nome e a hora.','Cada control queda firmado con tu nombre y la hora.'],
  'Add or remove staff in Settings.':['Dodaj lub usuń osoby w Ustawieniach.','Adaugă sau șterge personal în Setări.','Adicione ou remova pessoas nas Definições.','Añade o quita personal en Ajustes.'],
  'Report a fault':['Zgłoś usterkę','Raportează o defecțiune','Comunicar avaria','Informar de una avería'],'Add a photo':['Dodaj zdjęcie','Adaugă o fotografie','Adicionar foto','Añadir foto'],
  'overdue':['spóźnione','întârziat','atrasado','atrasado'],'Wastage, last 7 days':['Straty, ostatnie 7 dni','Pierderi, ultimele 7 zile','Desperdício, últimos 7 dias','Mermas, últimos 7 días'],
  'Staff training running out':['Kończą się szkolenia','Expiră instruirile personalului','Formações a expirar','Formaciones a punto de caducar'],
  'Back up the records':['Zrób kopię zapisów','Fă o copie a înregistrărilor','Fazer cópia dos registos','Haz una copia de los registros'],
  '4-weekly review':['Przegląd co 4 tygodnie','Revizuire la 4 săptămâni','Revisão de 4 semanas','Revisión cada 4 semanas'],
  'Photo added':['Zdjęcie dodane','Fotografie adăugată','Foto adicionada','Foto añadida'],'Photos':['Zdjęcia','Fotografii','Fotos','Fotos'],
};
// changing text: [pattern, [pl, ro, pt, es]] with $1… for the parts kept (themselves translated when they're known phrases)
const T_PATTERNS=[
  [/^(AM|PM) fridge & freezer temps$/,['$1 temperatury lodówek i zamrażarek','$1 temperaturi frigidere și congelatoare','$1 temperaturas de frigoríficos e congeladores','$1 temperaturas de neveras y congeladores']],
  [/^(AM|PM) salad bar item temps$/,['$1 temperatury baru sałatkowego','$1 temperaturi bar de salate','$1 temperaturas do bar de saladas','$1 temperaturas de la barra de ensaladas']],
  [/^(.+) · (AM|PM) check$/,['$1 · kontrola $2','$1 · verificare $2','$1 · verificação $2','$1 · control $2']],
  [/^Due in (.+)$/,['Za $1','În $1','Daqui a $1','En $1']],[/^In (\d.*)$/,['Za $1','În $1','Daqui a $1','En $1']],
  [/^Overdue by (.+)$/,['Spóźnione o $1','Întârziat cu $1','Atrasado $1','Con $1 de retraso']],[/^(.+) late$/,['$1 spóźnienia','$1 întârziere','$1 de atraso','$1 de retraso']],
  [/^Overdue: (.+)$/,['Spóźnione: $1','Întârziat: $1','Atrasado: $1','Atrasado: $1']],[/^Still overdue: (.+)$/,['Nadal spóźnione: $1','Încă întârziat: $1','Ainda atrasado: $1','Sigue atrasado: $1']],
  [/^Done (\d\d:\d\d)$/,['Zrobione $1','Gata $1','Feito $1','Hecho $1']],[/^Due by (\d\d:\d\d)$/,['Do $1','Până la $1','Até às $1','Antes de las $1']],
  [/^Signed off by (.+)$/,['Podpisane: $1','Semnat de $1','Assinado por $1','Firmado por $1']],[/^Sign off as (.+)$/,['Podpisz jako $1','Semnează ca $1','Assinar como $1','Firmar como $1']],
  [/^Good (?:morning|afternoon|evening), (.+)$/,['Cześć, $1','Bună, $1','Olá, $1','Hola, $1']],
  [/^(\d+) still to do today\.$/,['Dziś zostało: $1.','Rămase azi: $1.','Faltam hoje: $1.','Quedan hoy: $1.']],
  [/^(\d+) checks? overdue\.$/,['Spóźnione kontrole: $1.','Verificări întârziate: $1.','Verificações atrasadas: $1.','Controles atrasados: $1.']],
  [/^(\d+) unit\(s\) still to log$/,['Do zapisania: $1','Încă de înregistrat: $1','Por registar: $1','Por registrar: $1']],
  [/^(\d+) item\(s\) still to probe$/,['Do zmierzenia: $1','Încă de sondat: $1','Por medir: $1','Por medir: $1']],
  [/^(\d+) to do$/,['Do zrobienia: $1','De făcut: $1','Por fazer: $1','Por hacer: $1']],[/^Done today \((\d+)\)$/,['Zrobione dziś ($1)','Făcute azi ($1)','Feitas hoje ($1)','Hechos hoy ($1)']],
  [/^(AM|PM) check · (\d+) of (\d+) done$/,['Kontrola $1 · $2 z $3','Verificare $1 · $2 din $3','Verificação $1 · $2 de $3','Control $1 · $2 de $3']],
  [/^Then: (.+) · (.+)$/,['Potem: $1 · $2','Apoi: $1 · $2','Depois: $1 · $2','Después: $1 · $2']],
  [/^Rotisserie hold check · Spit (\d+)$/,['Kontrola ciepła rożna · Rożen $1','Verificare menținere rotisor · Frigarea $1','Verificação de manutenção · Espeto $1','Control de mantenimiento · Espeto $1']],
  [/^Rotisserie core temp · Spit (\d+)$/,['Temperatura w środku · Rożen $1','Temperatura la miez · Frigarea $1','Temperatura no centro · Espeto $1','Temperatura interna · Espeto $1']],
  [/^Cooling check · (.+)$/,['Kontrola schładzania · $1','Verificare răcire · $1','Verificação de arrefecimento · $1','Control de enfriamiento · $1']],
  [/^Delivery check · (.+)$/,['Kontrola dostawy · $1','Verificarea livrării · $1','Verificação da entrega · $1','Control de la entrega · $1']],
  [/^Re-check (.+)$/,['Sprawdź ponownie: $1','Reverifică: $1','Verificar de novo: $1','Volver a revisar: $1']],
  [/^(\d+)% of today’s checks$/,['$1% dzisiejszych kontroli','$1% din verificările de azi','$1% das verificações de hoje','$1% de los controles de hoy']],
  [/^(\d+) spits? on$/,['Rożny w użyciu: $1','Frigări pornite: $1','Espetos a funcionar: $1','Espetos en marcha: $1']],
  [/^Last done (.+)$/,['Ostatnio: $1','Ultima dată: $1','Última vez: $1','Última vez: $1']],
  [/^(\d+) to do · (.+)$/,['Do zrobienia: $1 · $2','De făcut: $1 · $2','Por fazer: $1 · $2','Por hacer: $1 · $2']],
  [/^(\d+) birds · hold ends (.+)$/,['$1 szt. · koniec trzymania $2','$1 bucăți · menținere până la $2','$1 frangos · manter até às $2','$1 pollos · mantener hasta las $2']],
  [/^(\d+) items$/,['$1 pozycji','$1 elemente','$1 itens','$1 elementos']],
];
const langOf=who=>{const L=state?.settings?.staffLang||{};return LI[L[who]]!=null?L[who]:'en'};
let uiLang='en';
function tr(s){const i=LI[uiLang];if(i==null)return s;
  const t=T_WORDS[s];if(t)return t[i];
  for(const [re,out] of T_PATTERNS){const m=s.match(re);if(m)return out[i].replace(/\$(\d)/g,(_,n)=>{const g=m[+n]||'';return T_WORDS[g]?T_WORDS[g][i]:g})}
  return s}
const T_SKIP='script,style,textarea,input,select,[contenteditable],[data-noi18n],.plan-doc,#report';
const T_ATTRS=['placeholder','aria-label','title'];
// what each text node and attribute said in English, so the page can switch back (or to another language)
const T_ORIG=new WeakMap();
function trText(n){const p=n.parentElement;if(!p||p.closest(T_SKIP))return;
  let o=T_ORIG.get(n);if(!o||(n.nodeValue!==o.t&&n.nodeValue!==o.v))o={v:n.nodeValue};
  const s=o.v.trim();if(!s)return;const nv=uiLang==='en'?o.v:o.v.replace(s,tr(s));o.t=nv;T_ORIG.set(n,o);if(n.nodeValue!==nv)n.nodeValue=nv}
function trAttrs(el){let m=T_ORIG.get(el);
  for(const a of T_ATTRS){const v=el.getAttribute(a);if(v==null)continue;
    m=m||{};let o=m[a];if(!o||(v!==o.t&&v!==o.v))o=m[a]={v};const nv=uiLang==='en'?o.v:tr(o.v);o.t=nv;if(v!==nv)el.setAttribute(a,nv)}
  if(m)T_ORIG.set(el,m)}
function trNode(root){if(!root)return;
  if(root.nodeType===3){trText(root);return}
  if(root.nodeType!==1||root.closest(T_SKIP))return;trAttrs(root);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType===1&&n.matches(T_SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  for(let n=w.nextNode();n;n=w.nextNode()){if(n.nodeType===1)trAttrs(n);else trText(n)}}
// who is signed in decides the language; render() calls this first, and the whole page follows a change
function applyLang(){const l=state?.user?langOf(state.user):'en';if(l===uiLang)return;uiLang=l;document.documentElement.lang=l==='en'?'en-GB':l;trNode(document.body)}
const trObs=new MutationObserver(ms=>{if(uiLang==='en')return;for(const m of ms){if(m.type==='characterData')trText(m.target);else if(m.type==='attributes')trAttrs(m.target);else m.addedNodes.forEach(trNode)}});
trObs.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:T_ATTRS});
// Settings › Site: a language for each person
function langCard(){const S=state.settings,L=S.staffLang||{};
  return `<section class="card" id="sec-lang"><div class="card-h"><h2>Languages</h2></div>
    <p class="muted">Each person sees the screens they use on the line in their own language once they sign in. Records, reports and the inspector pack stay in English. The translations are a first draft: tell us if a phrase is wrong.</p>
    <div class="tblwrap"><table class="tbl"><tbody>${S.staff.map(p=>`<tr><td>${esc(p)}</td><td><select class="inp" data-act-change="staffLang" data-p="${esc(p)}" aria-label="Language for ${esc(p)}">${LANGS.map(([k,n])=>`<option value="${k}"${(L[p]||'en')===k?' selected':''}>${n}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div></section>`}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset?.actChange!=='staffLang')return;
  const S=state.settings,L=S.staffLang||(S.staffLang={});if(LI[t.value]!=null)L[t.dataset.p]=t.value;else delete L[t.dataset.p];save();applyLang();render();toast('Language saved')});
