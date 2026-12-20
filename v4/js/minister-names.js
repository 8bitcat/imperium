// V5.38 NAMNEN: ministrarnas namn efter hemlandets del av världen (Carl 12-20: «enormt mycket större namn variation»).
// Varje region har mansnamn (m), kvinnonamn (k) och efternamn (e), som mellanslagsskilda listor.
// Kandidaterna får 70 % namn från hemlandets region, 15 % från en granne eller en stor minoritet och 15 % från hela världen.
// Ett namn med två delar skrivs med understreck (Jean_Luc → Jean-Luc, Mary_Ann → Mary Ann i texten).

const R = {
  nordic: {
    m: 'Erik Lars Karl Anders Johan Per Nils Mikael Jan Hans Peter Olof Gunnar Sven Bengt Bo Leif Stefan Fredrik Mattias Henrik Magnus Gustav Oskar Axel Viktor Emil Filip Ludvig Arvid Ragnar Folke Sixten Valdemar Torbjörn Ingvar Kjell Björn Rune Holger Ola Knut Tore Halvard Sigurd Morten Rasmus Søren Jens Mads Asger Einar Gudmund Haakon Trygve Ulf Göran Kenneth Hugo Edvin Konrad Albin Elof Birger',
    k: 'Anna Eva Maria Karin Kristina Lena Kerstin Ingrid Birgitta Margareta Sara Emma Elin Ida Linnea Hanna Sofia Klara Ebba Maja Alva Elsa Signe Vera Tyra Alma Ester Astrid Greta Hedda Agnes Selma Ylva Lovisa Ulrika Cecilia Malin Therese Johanna Frida Matilda Ronja Ingeborg Solveig Sigrid Ragnhild Liv Kari Mette Pernille Dorthe Freja Gudrun Helga Siv Gunilla Märta Elvira',
    e: 'Andersson Johansson Karlsson Nilsson Eriksson Larsson Olsson Persson Svensson Gustafsson Pettersson Jonsson Jansson Hansson Lindqvist Berg Ahlström Wikner Sandell Rydberg Hallgren Öberg Falk Norling Ekdahl Holm Vinter Lundgren Sjöberg Wallin Engström Lind Bergström Fors Strand Ek Nyberg Blom Dahl Sundberg Hellström Åberg Ström Lilja Rask Grönlund Hedlund Lundqvist Forsberg Sandberg Björk Söderberg Nordin Isaksson Holmberg Hagen Johansen Hansen Olsen Larsen Nielsen Christensen Pedersen Jakobsen Solberg Haugen Bakken Moen Dahlberg Wiklund Sundqvist Fransson Mattsson Gunnarsson Magnusson Stefánsson Jónsdóttir',
  },
  finnish: {
    m: 'Juha Mikko Timo Matti Jari Kari Antti Pekka Heikki Janne Ville Jussi Lauri Eero Aleksi Joonas Onni Väinö Eino Toivo Ilmari Tapio Sakari Arto Markku Petri Kalle Teemu Olli Ismo Raimo Esa Hannu Veikko Paavo Aarne Leevi Niilo Urho Seppo',
    k: 'Anne Tuula Päivi Sari Johanna Minna Leena Riitta Tiina Hanna Laura Aino Helmi Elina Kaisa Noora Emmi Iida Venla Siiri Aada Lotta Pihla Inkeri Marjatta Anneli Kaarina Hilkka Tuulikki Satu Sanna Merja Pirjo Maarit Heli Outi Katja Eeva Silja Kerttu',
    e: 'Korhonen Virtanen Mäkinen Nieminen Mäkelä Hämäläinen Laine Heikkinen Koskinen Järvinen Lehtonen Lehtinen Saarinen Salminen Heinonen Niemi Heikkilä Kinnunen Salonen Turunen Salo Laitinen Tuominen Rantanen Karjalainen Jokinen Mattila Savolainen Lahtinen Ahonen Hiltunen Leppänen Ketola Aaltonen Väisänen Kettunen Peltonen Lindholm Räsänen Halonen',
  },
  anglo: {
    m: 'James John Robert Michael William David Richard Joseph Thomas Charles Christopher Daniel Matthew Anthony Mark Steven Andrew Paul Joshua Kenneth Kevin Brian George Timothy Ronald Edward Jason Jeffrey Ryan Jacob Gary Nicholas Eric Jonathan Stephen Larry Justin Scott Brandon Benjamin Samuel Gregory Alexander Patrick Frank Raymond Jack Dennis Jerry Tyler Aaron Henry Douglas Nathan Peter Harold Oliver Harry Liam Noah Ethan Owen Callum Rhys Declan Seamus Hamish Angus Fergus Lachlan',
    k: 'Mary Patricia Jennifer Linda Elizabeth Barbara Susan Jessica Sarah Karen Lisa Nancy Betty Margaret Sandra Ashley Kimberly Emily Donna Michelle Carol Amanda Dorothy Melissa Deborah Stephanie Rebecca Sharon Laura Cynthia Kathleen Amy Angela Shirley Anna Brenda Pamela Emma Nicole Helen Samantha Katherine Christine Debra Rachel Carolyn Janet Catherine Maria Heather Diane Ruth Julie Olivia Joyce Virginia Victoria Kelly Lauren Christina Joan Evelyn Judith Megan Andrea Cheryl Hannah Jacqueline Martha Gloria Teresa Ann Sara Madison Frances Kathryn Janice Jean Abigail Alice Grace Chloe Siobhan Niamh Fiona Isla Eilidh Bronwyn',
    e: 'Smith Johnson Williams Brown Jones Miller Davis Wilson Anderson Taylor Thomas Moore Martin Jackson Thompson White Harris Clark Lewis Robinson Walker Young Allen King Wright Scott Hill Green Adams Baker Nelson Carter Mitchell Roberts Turner Phillips Campbell Parker Evans Edwards Collins Stewart Morris Murphy Cook Rogers Morgan Cooper Peterson Reed Bailey Bell Kelly Howard Ward Cox Richardson Wood Watson Brooks Bennett Gray James Hughes Price Myers Long Foster Sanders Ross Powell Sullivan Russell Fisher Henderson Coleman Patterson Jenkins Perry Butler Barnes Hayes Graham Murray Kennedy Wallace Gibson Fraser MacDonald OBrien Byrne Walsh Doyle Ryan McCarthy Lynch Quinn Gallagher Davies Hughes Llewellyn Pritchard',
  },
  german: {
    m: 'Hans Peter Klaus Wolfgang Jürgen Dieter Thomas Michael Andreas Stefan Frank Uwe Bernd Ralf Matthias Markus Christian Jörg Holger Rainer Helmut Günter Horst Karl Heinz Werner Manfred Gerhard Friedrich Ludwig Maximilian Felix Lukas Jonas Leon Paul Finn Moritz Julian Tobias Florian Sebastian Benedikt Konstantin Johannes Elias Lorenz Anton Ferdinand Gottfried Reinhard Ulrich Volker Detlef Dirk',
    k: 'Ursula Monika Petra Sabine Renate Karin Helga Brigitte Ingrid Gabriele Andrea Claudia Susanne Birgit Heike Stefanie Nicole Katrin Anja Julia Lena Hannah Lea Leonie Marie Sophie Johanna Charlotte Emilia Mia Clara Paula Greta Ida Frieda Mathilda Luise Hildegard Gertrud Elfriede Erika Annegret Dagmar Ulrike Silke Doris Margot Christa Liselotte',
    e: 'Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann Schäfer Koch Bauer Richter Klein Wolf Schröder Neumann Schwarz Zimmermann Braun Krüger Hofmann Hartmann Lange Schmitt Werner Schmitz Krause Meier Lehmann Schmid Schulze Maier Köhler Herrmann König Walter Mayer Huber Kaiser Fuchs Peters Lang Scholz Möller Weiß Jung Hahn Vogel Friedrich Keller Günther Frank Berger Winkler Roth Beck Lorenz Baumann Franke Albrecht Graf Brandt Gruber Steiner Moser Egger Hubmann Brunner Gasser',
  },
  dutch: {
    m: 'Jan Pieter Hendrik Willem Johannes Cornelis Gerrit Dirk Kees Bram Daan Sem Lars Thijs Ruben Jesse Stijn Joost Maarten Bas Wouter Sander Jeroen Floris Ruud Arjen Hidde Jelle Sjoerd Wim Rutger Joris Teun Mees Luuk Niels Koen Hugo Bart Freek',
    k: 'Anna Maria Johanna Cornelia Elisabeth Wilhelmina Hendrika Sanne Lotte Fleur Femke Eva Lisa Iris Noor Julia Sophie Tess Isa Roos Anouk Esther Inge Marieke Annemieke Mirjam Ingrid Petra Linda Wendy Saskia Marloes Kim Nienke Lieke Merel Joke Liesbeth Gerda Tineke',
    e: 'de_Jong Jansen de_Vries van_den_Berg van_Dijk Bakker Janssen Visser Smit Meijer de_Boer Mulder de_Groot Bos Vos Peters Hendriks van_Leeuwen Dekker Brouwer de_Wit Dijkstra Smits de_Graaf van_der_Meer van_der_Linden Kok Jacobs de_Haan Vermeulen van_den_Heuvel van_der_Veen van_den_Broek de_Bruijn de_Bruin van_der_Heijden Schouten van_Beek Willems van_Vliet Peeters Maes Claes Goossens Wouters De_Smet Dubois',
  },
  french: {
    m: 'Jean Pierre Michel André Philippe Alain Bernard Jacques Daniel Patrick Nicolas Christophe Laurent Frédéric Stéphane Olivier Sébastien Julien Thomas Antoine Guillaume Mathieu Maxime Alexandre Hugo Lucas Louis Gabriel Arthur Raphaël Jules Léo Théo Baptiste Clément Étienne François Henri Lucien Marcel Gérard Yves Thierry Didier Rémi Benoît Jean_Luc Jean_Marc Aurélien Corentin Gaspard',
    k: 'Marie Nathalie Isabelle Sylvie Catherine Françoise Monique Christine Valérie Sandrine Céline Sophie Aurélie Julie Camille Léa Manon Chloé Emma Inès Jade Louise Alice Lina Zoé Clémence Margaux Juliette Charlotte Élodie Amélie Anaïs Delphine Hélène Brigitte Colette Odile Mathilde Pauline Agathe Capucine Solène Marine Gaëlle Anne_Sophie Marie_Claire',
    e: 'Martin Bernard Dubois Thomas Robert Richard Petit Durand Leroy Moreau Simon Laurent Lefebvre Michel Garcia David Bertrand Roux Vincent Fournier Morel Girard André Lefèvre Mercier Dupont Lambert Bonnet François Martinez Legrand Garnier Faure Rousseau Blanc Guerin Muller Henry Roussel Nicolas Perrin Morin Mathieu Clement Gauthier Dumont Lopez Fontaine Chevalier Robin Masson Sanchez Gerard Nguyen Boyer Denis Lemaire Duval Joly Gautier Roger Roche Roy Noel Meyer Lucas Meunier Jean Perez Marchand Dufour Blanchard Marie Barbier Brun Dumas Brunet Schmitt Leroux Colin Fernandez',
  },
  iberian: {
    m: 'Antonio José Manuel Francisco David Juan Javier Daniel José_Luis Carlos Jesús Alejandro Miguel Rafael Pedro Pablo Ángel Sergio Fernando Jorge Luis Alberto Álvaro Diego Adrián Raúl Enrique Ramón Vicente Iván Rubén Óscar Andrés Joaquín Santiago Eduardo Víctor Roberto Jaime Ignacio Mario Marcos Hugo Martín Lucas Mateo Iker Unai Jordi Pau Xavier Joan Marc João Rui Tiago Duarte Gonçalo Afonso',
    k: 'María Carmen Ana Isabel Laura Cristina Marta Lucía Paula Elena Sara Raquel Pilar Rosa Dolores Mercedes Teresa Beatriz Silvia Patricia Rocío Nuria Montserrat Alba Claudia Irene Julia Martina Sofía Valeria Daniela Carla Noa Lola Vega Inés Alicia Esther Natalia Andrea Ainhoa Leire Itziar Núria Mireia Joana Beatriz Leonor Matilde Inês Margarida Catarina Mafalda',
    e: 'García Rodríguez González Fernández López Martínez Sánchez Pérez Gómez Martín Jiménez Ruiz Hernández Díaz Moreno Muñoz Álvarez Romero Alonso Gutiérrez Navarro Torres Domínguez Vázquez Ramos Gil Ramírez Serrano Blanco Molina Morales Suárez Ortega Delgado Castro Ortiz Rubio Marín Sanz Iglesias Medina Garrido Cortés Castillo Santos Lozano Guerrero Cano Prieto Méndez Cruz Calvo Gallego Vidal León Herrera Márquez Peña Flores Cabrera Campos Vega Fuentes Carrasco Diez Caballero Reyes Nieto Aguilar Pascual Santana Herrero Montero Lorenzo Hidalgo Giménez Ibáñez Ferrer Durán Silva Costa Oliveira Pereira Ferreira Almeida Carvalho Sousa Ribeiro Lopes Mendes Puig Font Soler Vila Etxeberria Agirre Goikoetxea',
  },
  latam: {
    m: 'José Juan Luis Carlos Jorge Miguel Pedro Alejandro Fernando Ricardo Eduardo Roberto Javier Francisco Manuel Héctor Raúl Sergio Arturo Alberto Enrique Andrés Diego Santiago Mateo Sebastián Matías Nicolás Emiliano Joaquín Tomás Benjamín Gabriel Daniel Rodrigo Gustavo Hernán Ernesto Óscar Rubén Felipe Ignacio Gonzalo Facundo Agustín Valentín Thiago Bruno Leonardo Esteban Mauricio Camilo Iván Cristian Julio Ramiro Leandro Marcelo',
    k: 'María Guadalupe Ana Rosa Patricia Juana Margarita Carmen Laura Verónica Claudia Gabriela Alejandra Daniela Mariana Valentina Camila Sofía Isabella Ximena Lucía Renata Regina Fernanda Victoria Paula Martina Valeria Catalina Florencia Agustina Antonella Milagros Paola Andrea Natalia Carolina Lorena Marcela Liliana Beatriz Graciela Silvia Adriana Mónica Leticia Yolanda Esperanza Luz Dolores Pilar Soledad Rocío',
    e: 'Hernández García Martínez López González Rodríguez Pérez Sánchez Ramírez Cruz Flores Gómez Morales Vázquez Reyes Jiménez Torres Díaz Gutiérrez Ruiz Mendoza Aguilar Ortiz Moreno Castillo Romero Álvarez Méndez Chávez Rivera Juárez Ramos Domínguez Herrera Medina Castro Vargas Guzmán Velázquez Muñoz Rojas Contreras Salazar Luna Ortega Guerrero Estrada Bautista Cortés Soto Núñez Ríos Delgado Silva Fuentes Navarro Peña Paredes Quispe Mamani Condori Huamán Fernández Acosta Benítez Sosa Figueroa Cabrera Molina Ponce Valdez Cárdenas Espinoza Campos Vega Carrillo Pacheco Ibarra',
  },
  brazil: {
    m: 'João José Antônio Francisco Carlos Paulo Pedro Lucas Luiz Marcos Luís Gabriel Rafael Daniel Marcelo Bruno Eduardo Felipe Raimundo Rodrigo Manoel Mateus André Fernando Fábio Leonardo Gustavo Guilherme Leandro Tiago Anderson Ricardo Márcio Jorge Sebastião Alexandre Roberto Edson Diego Vitor Sérgio Cláudio Davi Enzo Arthur Heitor Bernardo Miguel Théo Caio Otávio Renato',
    k: 'Maria Ana Francisca Antônia Adriana Juliana Márcia Fernanda Patrícia Aline Sandra Camila Amanda Bruna Jéssica Letícia Júlia Luciana Vanessa Mariana Gabriela Vera Vitória Larissa Cláudia Beatriz Luana Rita Sônia Renata Eliane Helena Alice Laura Manuela Valentina Sophia Isabela Heloísa Lorena Lívia Cecília Yasmin Rafaela Débora Tatiana Simone Raquel Thaís',
    e: 'Silva Santos Oliveira Souza Rodrigues Ferreira Alves Pereira Lima Gomes Costa Ribeiro Martins Carvalho Almeida Lopes Soares Fernandes Vieira Barbosa Rocha Dias Nascimento Andrade Moreira Nunes Marques Machado Mendes Freitas Cardoso Ramos Gonçalves Santana Teixeira Araújo Pinto Correia Cavalcanti Monteiro Moura Batista Campos Reis Duarte Rezende Farias Medeiros Siqueira Brito Coelho Pires Azevedo Tavares Borges Castro Prado Bezerra Queiroz Fonseca',
  },
  italian: {
    m: 'Giuseppe Giovanni Antonio Mario Luigi Francesco Angelo Vincenzo Pietro Salvatore Carlo Franco Domenico Bruno Paolo Michele Giorgio Aldo Sergio Luciano Marco Alessandro Andrea Matteo Lorenzo Leonardo Gabriele Riccardo Tommaso Edoardo Federico Davide Simone Stefano Roberto Massimo Fabio Enrico Claudio Emanuele Nicola Filippo Raffaele Gianluca Pierluigi Ettore Alberto Umberto Cesare Dario Ugo',
    k: 'Maria Anna Giuseppina Rosa Angela Giovanna Teresa Lucia Carmela Caterina Francesca Antonella Paola Laura Elena Giulia Chiara Sara Martina Alessia Valentina Federica Silvia Elisa Sofia Aurora Ginevra Beatrice Alice Ludovica Emma Greta Matilde Viola Bianca Camilla Arianna Serena Raffaella Daniela Patrizia Monica Cristina Marisa Loredana Gabriella Ornella Rita Simona Barbara',
    e: 'Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco Bruno Gallo Conti De_Luca Mancini Costa Giordano Rizzo Lombardi Moretti Barbieri Fontana Santoro Mariani Rinaldi Caruso Ferrara Galli Martini Leone Longo Gentile Martinelli Vitale Lombardo Serra Coppola De_Santis D_Angelo Marchetti Parisi Villa Conte Ferraro Ferri Fabbri Bianco Marini Grasso Valentini Messina Sala De_Angelis Gatti Pellegrini Palumbo Sanna Farina Rizzi Monti Cattaneo Morelli Amato Silvestri Mazza Testa Grassi Pellegrino Carbone Giuliani Benedetti Barone Rossetti Caputo Montanari Guerra Palmieri Bernardi Martino Fiore De_Rosa Ferretti Bellini',
  },
  greek: {
    m: 'Georgios Ioannis Konstantinos Dimitrios Nikolaos Panagiotis Vasileios Christos Athanasios Michail Evangelos Spyridon Antonios Anastasios Theodoros Andreas Charalampos Emmanouil Ilias Stavros Petros Alexandros Sotirios Pavlos Apostolos Kyriakos Leonidas Stylianos Thomas Achilleas Aristotelis Periklis Odysseas Fotis Markos',
    k: 'Maria Eleni Aikaterini Vasiliki Sofia Angeliki Georgia Dimitra Konstantina Paraskevi Anastasia Ioanna Despoina Christina Evangelia Kalliopi Athina Zoi Eirini Panagiota Theodora Chrysoula Stavroula Dafni Ariadni Danai Myrto Nefeli Fotini Kyriaki Ourania Thaleia Melina Xanthi Alexandra',
    e: 'Papadopoulos Papadakis Georgiou Oikonomou Pappas Vasileiou Nikolaou Karagiannis Papanikolaou Makris Dimitriou Konstantinou Ioannidis Christodoulou Antoniou Athanasiou Panagiotopoulos Alexiou Theodorou Michailidis Georgiadis Papageorgiou Angelopoulos Stavrou Lambrou Kostopoulos Raptis Zervas Kyriakou Economou Andreou Petridis Sarris Mavros Galanis Katsaros Vlachos Spanos Kalogeropoulos',
  },
  slavic_east: {
    m: 'Aleksandr Sergej Vladimir Dmitrij Andrej Aleksej Mikhail Ivan Nikolaj Jurij Igor Oleg Viktor Pavel Roman Maksim Artjom Denis Jevgenij Konstantin Anatolij Boris Grigorij Fjodor Leonid Vadim Stanislav Timur Kirill Matvej Lev Nikita Egor Bogdan Taras Mykola Oleksandr Volodymyr Dmytro Ostap Andrij Vasyl Petro Jaroslav Ruslan Svjatoslav Gleb Arsenij Tichon',
    k: 'Jelena Olga Natalja Tatjana Irina Svetlana Marina Ljudmila Anna Julija Galina Ekaterina Maria Valentina Nadezjda Vera Ljubov Oksana Darja Anastasija Polina Sofija Alina Viktorija Ksenija Elizaveta Arina Varvara Kristina Alisa Veronika Milana Larisa Raisa Zoja Tamara Nina Ganna Halyna Iryna Solomija Bohdana Myroslava Lesja Zlata Vasylysa',
    e: 'Ivanov Smirnov Kuznetsov Popov Vasiljev Petrov Sokolov Mikhajlov Novikov Fjodorov Morozov Volkov Aleksejev Lebedev Semjonov Jegorov Pavlov Kozlov Stepanov Nikolajev Orlov Andrejev Makarov Nikitin Zakharov Zajtsev Solovjov Borisov Jakovlev Grigorjev Romanov Vorobjov Sergejev Frolov Aleksandrov Dmitrijev Koroljov Gusev Kiseljov Iljin Maksimov Poljakov Sorokin Vinogradov Kovaljov Belov Medvedev Antonov Tarasov Zjukov Baranov Filippov Komarov Davydov Shevchenko Kovalenko Bondarenko Tkachenko Kravchenko Oliynyk Shevchuk Koval Polishchuk Bondar Melnyk Lysenko Marchenko Rudenko Savchenko Petrenko Moroz Hrytsenko Kozak',
  },
  slavic_west: {
    m: 'Piotr Krzysztof Andrzej Tomasz Paweł Jan Michał Marcin Grzegorz Józef Łukasz Adam Zbigniew Jerzy Tadeusz Mateusz Dariusz Mariusz Wojciech Ryszard Jakub Kamil Szymon Filip Antoni Franciszek Kacper Wiktor Igor Bartosz Jiří Petr Josef Pavel Martin Tomáš Jaroslav Miroslav Zdeněk Václav Vojtěch Ondřej Lukáš Matěj Radek Juraj Marek Peter Ľubomír Milan',
    k: 'Anna Maria Katarzyna Małgorzata Agnieszka Barbara Ewa Krystyna Elżbieta Magdalena Joanna Zofia Monika Teresa Danuta Natalia Aleksandra Karolina Marta Beata Dorota Julia Zuzanna Hanna Maja Lena Alicja Oliwia Wiktoria Pola Jana Eva Hana Lenka Kateřina Lucie Veronika Tereza Markéta Petra Martina Jitka Dagmar Simona Barbora Klára Ivana Zuzana Dominika',
    e: 'Nowak Kowalski Wiśniewski Wójcik Kowalczyk Kamiński Lewandowski Zieliński Szymański Woźniak Dąbrowski Kozłowski Jankowski Mazur Kwiatkowski Krawczyk Piotrowski Grabowski Nowakowski Pawłowski Michalski Nowicki Adamczyk Dudek Zając Wieczorek Jabłoński Król Majewski Olszewski Jaworski Wróbel Malinowski Pawlak Witkowski Walczak Stępień Górski Rutkowski Michalak Sikora Ostrowski Baran Duda Szewczyk Tomaszewski Pietrzak Marciniak Wróblewski Zalewski Novák Svoboda Novotný Dvořák Černý Procházka Kučera Veselý Horák Němec Marek Pospíšil Pokorný Hájek Král Jelínek Růžička Beneš Fiala Sedláček Doležal Zeman Kolář Navrátil Čermák Horváth Kováč Varga Tóth Nagy Baláž Szabó Molnár Lukáč',
  },
  slavic_south: {
    m: 'Marko Nikola Stefan Luka Aleksandar Milan Dragan Zoran Goran Dejan Nenad Srđan Miloš Vladimir Ivan Petar Jovan Đorđe Bojan Uroš Vuk Lazar Filip Matej Ante Josip Tomislav Mario Davor Hrvoje Krešimir Damir Mirza Emir Adnan Haris Kenan Tarik Edin Jure Matevž Rok Žiga Blaž Georgi Dimitar Ivaylo Hristo Todor Kaloyan Atanas Boris',
    k: 'Ana Marija Milica Jelena Ivana Dragana Snežana Gordana Vesna Biljana Jovana Katarina Teodora Sara Mila Nina Tamara Maja Petra Lucija Ema Dora Mia Lana Iva Martina Ljiljana Nada Mirjana Zorica Amra Lejla Selma Emina Azra Ajla Merima Špela Nika Zala Neža Tjaša Desislava Mariya Gergana Radostina Yana Elitsa Svetla Viktoria',
    e: 'Jovanović Petrović Nikolić Marković Đorđević Stojanović Ilić Stanković Pavlović Milošević Popović Simić Kostić Todorović Lazić Mitrović Horvat Kovačević Babić Marić Jurić Novak Kovačić Knežević Vuković Matić Tomić Pavić Radić Božić Perić Grgić Hodžić Hadžić Delić Begović Mehmedović Hasanović Kovač Krajnc Zupan Potočnik Mlakar Vidmar Golob Ivanov Georgiev Dimitrov Petrov Nikolov Hristov Stoyanov Todorov Iliev Angelov Atanasov',
  },
  danube: {
    m: 'László István József János Zoltán Sándor Gábor Ferenc Attila Péter Tamás Zsolt Tibor András Csaba Imre Balázs Bence Máté Levente Ádám Dávid Botond Barnabás Gergely Ion Gheorghe Vasile Constantin Nicolae Mihai Andrei Alexandru Ștefan Florin Adrian Cristian Bogdan Radu Mircea Ionuț Matei Darius Tudor Sorin Lucian',
    k: 'Mária Erzsébet Katalin Ilona Éva Anna Zsuzsanna Margit Judit Ágnes Andrea Erika Krisztina Eszter Hanna Zsófia Lili Boglárka Réka Dóra Noémi Petra Vivien Csilla Orsolya Elena Ioana Maria Andreea Ana Mihaela Gabriela Alexandra Cristina Daniela Raluca Irina Bianca Alina Simona Diana Larisa Roxana Sorina Teodora Iulia Ilinca Smaranda',
    e: 'Nagy Kovács Tóth Szabó Horváth Varga Kiss Molnár Németh Farkas Balogh Papp Takács Juhász Lakatos Mészáros Oláh Simon Rácz Fekete Szilágyi Török Fehér Balázs Gál Kis Szűcs Kocsis Orsós Pintér Popescu Ionescu Popa Pop Radu Dumitru Stan Stoica Gheorghe Matei Ciobanu Rusu Munteanu Mihai Florea Constantin Dinu Moldovan Toma Marin Tudor Lungu Barbu Neagu Cristea Enache Ene Diaconu',
  },
  baltic: {
    m: 'Jonas Tomas Mantas Darius Andrius Paulius Lukas Matas Kajus Dominykas Gintaras Algirdas Vytautas Mindaugas Rokas Jānis Andris Mārtiņš Kārlis Edgars Uldis Raimonds Artūrs Valdis Roberts Kristaps Toomas Jaan Andres Mart Tõnu Rein Priit Sander Rasmus Kaspar Markus',
    k: 'Rūta Ieva Lina Agnė Greta Austėja Emilija Gabija Kamilė Ugnė Aistė Jurgita Inga Daiva Laima Anna Kristīne Līga Ilze Inese Dace Laura Elīza Sofija Marta Evelīna Katrīn Tiina Kadri Liis Kristiina Mari Triin Maarja Hanna Grete Elisabeth',
    e: 'Kazlauskas Jankauskas Petrauskas Stankevičius Vasiliauskas Žukauskas Butkus Paulauskas Urbonas Kavaliauskas Balčiūnas Navickas Ramanauskas Bērziņš Kalniņš Ozoliņš Jansons Liepiņš Krūmiņš Balodis Eglītis Zariņš Pētersons Vītols Klaviņš Tamm Saar Sepp Mägi Kask Kukk Rebane Ilves Pärn Koppel Lepik Kuusk Mets',
  },
  turkic: {
    m: 'Mehmet Mustafa Ahmet Ali Hüseyin Hasan İbrahim İsmail Osman Yusuf Murat Ömer Ramazan Halil Süleyman Abdullah Mahmut Recep Salih Kemal Emre Burak Can Cem Deniz Eren Kerem Kaan Mert Arda Baran Yiğit Efe Alp Tolga Serkan Volkan Onur Tarık Nurlan Yerlan Askar Daniyar Aibek Rustam Bakhtiyor Jasur Farrukh Sherzod Rauf Elchin Ilham Rashad Anar Tural',
    k: 'Fatma Ayşe Emine Hatice Zeynep Elif Meryem Şerife Zehra Sultan Hanife Merve Özlem Esra Yasemin Büşra Gamze Derya Ebru Selin Defne Ecrin Azra Nehir Asel Yağmur Ceren İrem Pınar Duygu Aigerim Aizhan Dana Madina Gulnara Saule Nilufar Dilnoza Malika Shahnoza Gulnora Aysel Leyla Gunel Nigar Sevinj Narmin',
    e: 'Yılmaz Kaya Demir Şahin Çelik Yıldız Yıldırım Öztürk Aydın Özdemir Arslan Doğan Kılıç Aslan Çetin Kara Koç Kurt Özkan Şimşek Polat Korkmaz Özer Erdem Güneş Aksoy Tekin Bulut Ünal Bozkurt Turan Tuncer Karaca Akın Uçar Nurlanov Seitkali Abenov Zhumabayev Akhmetov Iskakov Tursunov Karimov Rakhimov Yusupov Alimov Mirzayev Aliyev Mammadov Hasanov Huseynov Guliyev Ismayilov Abdullayev',
  },
  arabic: {
    m: 'Mohammed Ahmed Ali Omar Mahmoud Mustafa Hassan Hussein Ibrahim Youssef Khaled Abdullah Abdulrahman Saeed Salem Tariq Nabil Karim Samir Faisal Hamza Bilal Ziad Rami Fadi Walid Jamal Adel Majid Nasser Sultan Rashid Hamad Saleh Fahad Bandar Turki Mansour Waleed Osama Amr Hesham Sherif Tamer Yasser Anas Zaid Rayan Yazan Laith Qasim Idris Younes Mehdi Hakim Sofiane Amine Rachid Nordine',
    k: 'Fatima Aisha Maryam Khadija Zainab Amina Layla Noor Sara Hana Huda Rania Dina Nadia Salma Yasmin Lina Rana Reem Dalia Mona Samira Nour Jana Malak Ruqayya Asma Hiba Iman Shaima Haya Lamia Maha Najwa Basma Ghada Hala Wafaa Suha Abeer Manal Leen Joud Lujain Tala Farah Rahaf Shahd Ines Houda Meriem Khadija Soukaina',
    e: 'Al-Sayed Haddad Khalil Hassan Mansour Nasser Saleh Abdallah Ibrahim Youssef Hamdan Qasim Farouk Rahman Aziz Sharif Darwish Barakat Khoury Najjar Habib Fares Saad Mahmoud Suleiman Othman Zayed Al-Masri Al-Amin Al-Rashid Al-Hashimi Al-Farsi Al-Qahtani Al-Ghamdi Al-Zahrani Al-Shammari Al-Otaibi Al-Dosari Al-Mutairi Al-Harbi Al-Balushi Al-Kuwari Al-Thani Benali Bouazizi Trabelsi Benjelloun El_Idrissi Alaoui Bennani Tazi Chraibi Belkacem Boudiaf Mansouri Hamidi Amrani Saidi Haddadi El_Masri Abdelaziz Moustafa Shaker Gaber Fathy Ramadan Ezzat',
  },
  persian: {
    m: 'Ali Mohammad Hossein Reza Mehdi Hamid Amir Saeed Majid Mahmoud Hassan Javad Abbas Morteza Mostafa Farhad Behnam Babak Dariush Kourosh Arash Kian Navid Omid Payam Ramin Siavash Sina Parsa Arman Bardia Kamran Shahram Peyman Ahmad Abdul Farid Karim Rahim Wahid Jamshid Firuz Rustam Bahrom',
    k: 'Fatemeh Zahra Maryam Masoumeh Sakineh Leila Narges Mahsa Parisa Shirin Nasrin Roya Mina Niloufar Sara Ziba Golnar Azadeh Elham Farnaz Laleh Mahnaz Shabnam Yasaman Setareh Anahita Darya Kimia Ava Hasti Nazanin Pegah Roxana Soraya Tahmineh Parvin Malalai Zarina Farida Gulnora Manizha Dilafruz',
    e: 'Mohammadi Hosseini Ahmadi Rezaei Moradi Karimi Jafari Rahimi Hashemi Mousavi Ghasemi Sadeghi Ebrahimi Kazemi Akbari Heidari Rostami Shahbazi Farahani Tehrani Esfahani Shirazi Kermani Tabrizi Najafi Amini Nazari Ansari Bagheri Mirzaei Salehi Nouri Zamani Azimi Karimzada Popal Stanikzai Rahmonov Sharipov Nazarov',
  },
  southasia: {
    m: 'Rajesh Suresh Ramesh Mahesh Amit Rahul Sanjay Vijay Anil Sunil Arjun Rohan Aarav Vivaan Aditya Krishna Ishaan Kabir Ayaan Dhruv Ravi Deepak Manoj Prakash Ashok Vikram Nikhil Siddharth Karan Harsh Anand Gopal Venkat Srinivas Mohan Raju Imran Faisal Usman Bilal Hamza Zubair Asif Tariq Shahid Rafiq Abdul Rakib Tanvir Arif Habib Sabbir Prabin Bishal Saroj Nuwan Kasun Tharindu Dinesh',
    k: 'Priya Anjali Pooja Neha Sunita Anita Kavita Lakshmi Sita Radha Meena Rekha Deepa Divya Shreya Ananya Aadhya Diya Saanvi Ishita Kavya Riya Aishwarya Shalini Nisha Swati Asha Usha Geeta Savitri Parvati Durga Meera Ayesha Fatima Sana Zara Hira Mahnoor Amna Iqra Nadia Rukhsana Farzana Nusrat Taslima Shirin Sabina Sunita Sarita Nirmala Dilani Nadeesha Chamari Ishara',
    e: 'Sharma Verma Gupta Singh Kumar Patel Shah Mehta Joshi Reddy Rao Nair Menon Iyer Pillai Das Bose Chatterjee Banerjee Mukherjee Ghosh Sen Roy Chakraborty Desai Kapoor Malhotra Khanna Chopra Bhatia Agarwal Jain Pandey Mishra Tiwari Dubey Yadav Chauhan Rathore Naidu Hegde Kulkarni Patil Jadhav Gill Sandhu Dhillon Khan Ahmed Qureshi Malik Chaudhry Hussain Butt Siddiqui Sheikh Rahman Hossain Islam Uddin Chowdhury Miah Begum Shrestha Thapa Gurung Tamang Rai Adhikari Perera Fernando Silva Jayawardena Bandara Wickramasinghe',
  },
  chinese: {
    m: 'Wei Jun Hao Lei Yang Jie Tao Ming Qiang Gang Bin Hui Peng Bo Chao Hua Long Feng Jian Yong Liang Chen Xin Yu Zhen Kai Rui Zihan Haoran Yuxuan Zimo Junjie Jiahao Zixuan Yichen Mingze Tianyu Haoyu Bowen Wenbo Zhiwei Guoqiang Jianguo Weidong Xiaoming Dawei Jianhua Zhiqiang Chengwei Shaohua',
    k: 'Fang Jing Li Min Yan Ying Hong Xia Mei Lan Juan Ping Hua Yun Qing Ling Xue Na Lei Yue Xinyi Yutong Zihan Yuxi Ruoxi Shiyu Yiran Mengyao Xiaoxue Jiayi Siyu Yanan Lijuan Xiaoli Meiling Xiulan Guiying Shufen Yuzhen Huimin Wenjing Lingling Yuhan Ziyi Qiaoyu Shihan Mingyue',
    e: 'Wang Li Zhang Liu Chen Yang Huang Zhao Wu Zhou Xu Sun Ma Zhu Hu Guo He Lin Gao Luo Zheng Liang Xie Song Tang Han Feng Deng Cao Peng Zeng Xiao Tian Dong Pan Yuan Cai Jiang Yu Du Ye Cheng Wei Su Lü Ding Ren Lu Yao Shen Zhong Jiang Cui Tan Liao Fan Wang Jin Shi Jia Xia Fu Fang Zou Xiong Bai Meng Qin Qiu Hou Jiang Yin Xue Yan Duan Lei Long Li Tao He Hao',
  },
  japanese: {
    m: 'Hiroshi Takashi Kenji Makoto Kazuo Satoshi Yuki Daisuke Takeshi Akira Shota Haruto Yuto Sota Ren Riku Kaito Hinata Minato Yamato Sora Haruki Kenta Ryota Shun Taro Ichiro Jiro Masaru Noboru Tetsuya Koji Shinji Naoki Yusuke Tatsuya Kazuki Tomoya Hayato Daiki',
    k: 'Yoko Keiko Kazuko Michiko Akiko Yumiko Naoko Tomoko Emiko Sachiko Yuko Mayumi Kumiko Megumi Aya Yui Hina Sakura Mio Yuna Riko Mei Aoi Himari Rin Saki Haruka Nanami Ayaka Misaki Miyu Kana Natsuki Chihiro Ayumi Eri Kaori Naomi Mai Asuka',
    e: 'Sato Suzuki Takahashi Tanaka Watanabe Ito Yamamoto Nakamura Kobayashi Kato Yoshida Yamada Sasaki Yamaguchi Matsumoto Inoue Kimura Hayashi Shimizu Yamazaki Mori Abe Ikeda Hashimoto Yamashita Ishikawa Nakajima Maeda Fujita Ogawa Goto Okada Hasegawa Murakami Kondo Ishii Saito Sakamoto Endo Aoki Fujii Nishimura Fukuda Ota Miura Okamoto Matsuda Nakagawa Harada Ono',
  },
  korean: {
    m: 'Min_jun Seo_jun Do_yun Ha_joon Ji_ho Joon_ho Ji_hoon Hyun_woo Sung_min Dong_hyun Jae_won Young_ho Sang_woo Tae_yang Woo_jin Seung_hyun Kyung_soo Jong_un Byung_chul Jin_woo Hyun_su Eun_woo Si_woo Yu_jun Gun_woo',
    k: 'Seo_yeon Ji_woo Ha_eun Min_seo Ji_yoo Su_ah Ye_eun Ji_min Soo_jin Eun_ji Hye_jin Mi_kyung Young_mi Ji_young Eun_young Min_ji So_yeon Yu_na Da_eun Chae_won Ha_yoon Seo_ah Na_yeon Bo_ra Hye_won',
    e: 'Kim Lee Park Choi Jung Kang Cho Yoon Jang Lim Han Oh Seo Shin Kwon Hwang Ahn Song Jeon Hong Yoo Ko Moon Yang Son Bae Baek Heo Nam Noh Ha Kwak Sung Cha Joo Woo Gu Min Ryu Na',
  },
  seasia: {
    m: 'Bao Minh Duc Hung Tuan Anh Quang Thanh Long Hieu Somchai Somsak Prasert Anan Chaiwat Kittisak Narong Arthit Thanawat Budi Agus Bambang Joko Andi Rizky Dimas Fajar Hendra Wahyu Ahmad Hafiz Amirul Farid Syafiq Juan Jose Mark John_Paul Rodrigo Ramon Jericho Aung Kyaw Min Sokha Dara Vannak Somphone Bounmy',
    k: 'Lan Mai Linh Huong Thu Hoa Trang Ngoc Phuong Thao Siriporn Somying Malee Nittaya Ploy Kanya Suda Pim Dewi Siti Sri Putri Ayu Wulan Indah Ratna Rina Nurul Aisyah Farah Nur_Ain Liyana Maria Grace Kristine Angelica Mary_Joy Princess Rosario Thida Hla Su Sreymom Bopha Chantha Malaythong',
    e: 'Nguyen Tran Le Pham Hoang Phan Vu Dang Bui Do Ho Ngo Duong Ly Saetang Srisuk Chaiyaporn Wongsa Rattanakorn Boonmee Kongkaew Thongchai Suwannarat Santoso Wijaya Saputra Hidayat Kusuma Pratama Gunawan Setiawan Halim Tan Lim Lee Wong Abdullah Ismail Rahman Othman Hamzah Santos Reyes Cruz Bautista Ocampo Garcia Mendoza Aquino Villanueva Win Soe Htun Oo Sok Chea Phommasack Sayavong',
  },
  africa: {
    m: 'Oluwaseun Chinedu Emeka Babatunde Tunde Adebayo Ifeanyi Chukwuma Obinna Kelechi Kwame Kofi Kwabena Yaw Kojo Kwesi Mamadou Ibrahima Moussa Ousmane Cheikh Abdoulaye Amadou Sekou Boubacar Thabo Sipho Themba Bongani Mandla Lwazi Tshepo Kagiso Musa Juma Baraka Jabari Hamisi Omari Daudi Abebe Tesfaye Dawit Yonas Haile Getachew Kiprono Kipchoge Wanjiru Otieno Ochieng Kamau Mwangi Njoroge Tendai Tatenda Farai Chipo Simba',
    k: 'Ngozi Chiamaka Adaeze Funmilayo Folake Yetunde Abimbola Nkechi Amaka Ifeoma Ama Akosua Abena Efua Adwoa Yaa Aminata Fatoumata Mariama Aissatou Awa Khady Rokhaya Ndeye Nomvula Thandiwe Zanele Lindiwe Nokuthula Palesa Lerato Naledi Busisiwe Amani Zawadi Neema Rehema Imani Wanjiru Achieng Akinyi Nyambura Wambui Makena Almaz Tigist Hirut Meseret Selam Tsion Rudo Nyasha Tariro Ruvimbo Kudzai',
    e: 'Okafor Okonkwo Adeyemi Balogun Ogunleye Eze Nwosu Obi Chukwu Adebayo Afolabi Mensah Owusu Boateng Asante Appiah Osei Agyeman Darko Diallo Traoré Keita Camara Coulibaly Diop Ndiaye Sow Ba Cissé Touré Kone Dlamini Nkosi Ndlovu Khumalo Mokoena Mahlangu Zulu Mthembu Sithole Mbeki Mwangi Kamau Otieno Kiplagat Kipchumba Njoroge Wanjiku Onyango Odhiambo Mutua Kimani Juma Hassan Mohamed Bekele Tadesse Girma Alemu Haile Wolde Moyo Ncube Chikwanha Banda Phiri Mwale Tembo Lungu Mbewe',
  },
  hebrew: {
    m: 'David Moshe Yosef Avraham Yitzhak Yaakov Daniel Michael Eitan Noam Ariel Omer Itai Yonatan Amit Ido Uri Guy Tal Nadav Ronen Eyal Shai Gal Yuval Asaf Erez Lior Avi Shlomo Binyamin Natan Ilan Doron Gideon Ehud',
    k: 'Sarah Rachel Rivka Leah Miriam Esther Noa Tamar Shira Yael Maya Talia Hila Michal Adi Neta Lior Gal Inbar Keren Orly Dana Efrat Sivan Ayelet Liat Merav Galit Ronit Yaara Avigail Hadas Naama Dafna Ruth Hannah',
    e: 'Cohen Levi Mizrahi Peretz Biton Dahan Avraham Friedman Malka Azoulay Katz Yosef David Amar Ohayon Hadad Gabay Ben_David Shapiro Klein Rosenberg Goldberg Stern Weiss Ben_Ami Shalom Ashkenazi Golan Barak Navon Carmel Even Tal Sharon Levy Kaplan Segal Bar Peleg',
  },
};

// ISO 3166-1 numeriskt → region (resten räknas ut av världsdelen i REGION_FALLBACK)
const MAP = {
  nordic: '752 578 208 352 304 234 248',
  finnish: '246',
  anglo: '840 826 124 036 554 372 016 316 580 090 242 548 776 882 798 296 583 584 585 520 052 044 388 780 028 662 670 308 212 659 084 328 092 136 060 239 238 654 833 831 832',
  german: '276 040 756 438 442',
  dutch: '528 056 533 531 534 740',
  french: '250 492 254 312 474 638 175 540 258 876 666 652 663 332',
  iberian: '724 620 020 226 132 678 624 626 292',
  latam: '484 032 170 152 604 862 192 214 218 068 600 858 320 340 222 558 188 591 630',
  brazil: '076',
  italian: '380 674 336 470',
  greek: '300 196',
  slavic_east: '643 804 112',
  slavic_west: '616 203 703',
  slavic_south: '688 191 070 705 807 100 499 383 008',
  danube: '348 642 498',
  baltic: '440 428 233',
  turkic: '792 031 398 860 795 417',
  arabic: '682 818 368 760 400 422 784 414 634 048 512 887 434 788 012 504 729 275 478 732 262 174',
  persian: '364 004 762',
  southasia: '356 586 050 524 144 064 462',
  chinese: '156 158 344 446 702',
  japanese: '392',
  korean: '410 408',
  seasia: '704 764 360 458 608 104 116 418 096 626',
  africa: '566 288 404 231 710 834 800 024 180 178 120 140 148 384 686 466 854 562 204 768 324 694 430 270 624 132 646 108 454 894 716 508 072 426 748 516 450 480 690 706 232 728 266 226',
  hebrew: '376',
  general: '010 260 334 581 999 016',
};
const REGION_OF = {};
for (const [reg, ids] of Object.entries(MAP)) for (const id of ids.split(' ')) if (!REGION_OF[Number(id)]) REGION_OF[Number(id)] = reg;
// grannar och stora minoriteter: härifrån tas 15 % av namnen
const NEIGH = {
  nordic: ['finnish', 'baltic', 'arabic', 'slavic_south', 'persian', 'german'],
  finnish: ['nordic', 'baltic', 'slavic_east'],
  anglo: ['latam', 'southasia', 'chinese', 'africa', 'iberian', 'italian'],
  german: ['turkic', 'slavic_west', 'italian', 'dutch', 'slavic_south', 'arabic'],
  dutch: ['german', 'french', 'arabic', 'turkic', 'anglo'],
  french: ['arabic', 'africa', 'iberian', 'italian', 'german'],
  iberian: ['latam', 'arabic', 'french', 'brazil'],
  latam: ['iberian', 'italian', 'brazil', 'anglo'],
  brazil: ['latam', 'italian', 'japanese', 'iberian', 'africa'],
  italian: ['french', 'danube', 'arabic', 'slavic_south'],
  greek: ['slavic_south', 'turkic', 'italian'],
  slavic_east: ['turkic', 'slavic_west', 'baltic', 'persian'],
  slavic_west: ['slavic_east', 'german', 'danube'],
  slavic_south: ['danube', 'greek', 'turkic', 'italian'],
  danube: ['slavic_west', 'slavic_south', 'german'],
  baltic: ['slavic_east', 'nordic', 'finnish'],
  turkic: ['arabic', 'persian', 'slavic_east'],
  arabic: ['persian', 'turkic', 'southasia', 'africa', 'french'],
  persian: ['arabic', 'turkic', 'southasia'],
  southasia: ['persian', 'arabic', 'seasia'],
  chinese: ['seasia', 'korean', 'japanese'],
  japanese: ['korean', 'chinese'],
  korean: ['chinese', 'japanese'],
  seasia: ['chinese', 'southasia', 'arabic'],
  africa: ['arabic', 'french', 'anglo'],
  hebrew: ['slavic_east', 'arabic', 'anglo', 'french'],
};
export const NAME_REGIONS = Object.keys(R);
const cache = {};
const list = (reg, k) => (cache[reg + k] ||= R[reg][k].split(/\s+/).filter(Boolean).map((x) => x.replace(/_/g, (reg === 'korean' ? '-' : reg === 'dutch' || reg === 'arabic' || reg === 'italian' || reg === 'hebrew' ? ' ' : '-'))));
export const regionOf = (cid) => REGION_OF[Number(cid)] || null;
const pickArr = (a, r) => a[Math.floor(r() * a.length)];

// ett nytt namn: { first, last, kon, region }. kon = 'k' | 'm' | null (slumpas).
// young: i nordiska länder blandas de nyare namnen in (FIRST_YOUNG i ministers.js skickas med som extra)
export function rollName(home, r = Math.random, opt = {}) {
  const homeReg = regionOf(home);
  const x = r();
  let reg;
  if (homeReg && x < 0.7) reg = homeReg;
  else if (homeReg && x < 0.85) reg = pickArr(NEIGH[homeReg] || NAME_REGIONS, r);
  else reg = pickArr(NAME_REGIONS, r);
  if (!R[reg]) reg = 'anglo';
  const kon = opt.kon || (r() < 0.5 ? 'k' : 'm');
  let first = pickArr(list(reg, kon), r);
  if (opt.young && reg === 'nordic' && opt.youngList && r() < 0.5) {
    const y = opt.youngList.filter((n) => (opt.hon.has(n) ? 'k' : 'm') === kon);
    if (y.length) first = pickArr(y, r);
  }
  const last = pickArr(list(reg, 'e'), r);
  return { first, last, kon, region: reg };
}
// alla kvinnonamn (för konOf i gamla sparfiler är det bara de gamla listorna som behövs, men samma ord ska ge samma kön)
export function femaleNames() {
  const out = new Set();
  const male = new Set();
  for (const reg of NAME_REGIONS) for (const n of list(reg, 'm')) male.add(n);
  for (const reg of NAME_REGIONS) for (const n of list(reg, 'k')) if (!male.has(n)) out.add(n);
  return out;
}
export function nameCount() {
  let f = 0, e = 0;
  for (const reg of NAME_REGIONS) { f += list(reg, 'm').length + list(reg, 'k').length; e += list(reg, 'e').length; }
  return { first: f, last: e, regions: NAME_REGIONS.length };
}
