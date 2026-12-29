---
title: Neuf outils de sécurité gratuits, et quand s'en servir
description: Have I Been Pwned, Wireshark, CyberChef, VirusTotal, Ghidra, Kali, Nmap, Burp Suite, Metasploit : neuf outils gratuits suivis sur une semaine d'incident, et les examens qui les citent.
track: developpeurs
level: avance
order: 12
minutes: 10
updated: 2026-12-27
tags: outils, pentest, reverse engineering, Ghidra, Nmap, Burp Suite, Metasploit, Wireshark
---
La cybersécurité professionnelle ne repose pas sur des logiciels hors de prix. Deux des outils les plus utilisés du métier ont été écrits par des agences de renseignement et distribués gratuitement : Ghidra vient de la NSA américaine, CyberChef du GCHQ britannique. Pour comprendre à quoi sert chacun et dans quel ordre on les emploie, rien ne vaut un fil conducteur : suivons une entreprise fictive, « Boréal », à travers une mauvaise semaine, du premier signal d'alerte à la correction prouvée. Chaque outil répond à une question précise, et nous indiquons l'examen qui le cite, car plusieurs de ces outils figurent au programme du Security+, du CySA+ et du PenTest+.

## Ce que vous allez apprendre

- Neuf outils gratuits de référence et la question à laquelle chacun répond.
- L'enchaînement logique d'un incident : détection, analyse, puis test autorisé.
- Pourquoi l'autorisation écrite sépare le travail légal du délit.
- Dans quelles certifications (Security+, CySA+, PenTest+) ces outils apparaissent.

## Lundi : un signal faible

Un lundi matin, un compte de Boréal se connecte depuis deux pays en une heure. Première question : ce compte a-t-il déjà fuité ailleurs ?

- **Have I Been Pwned** ([haveibeenpwned.com](https://haveibeenpwned.com)) recense les adresses e-mail et mots de passe apparus dans des fuites connues. On y vérifie si une adresse professionnelle traîne dans une base compromise, signe qu'un mot de passe réutilisé est peut-être connu des attaquants. Le service propose aussi une API pour surveiller tout un domaine.

Le trafic réseau paraît anormal. Deuxième question : que transporte-t-il réellement ?

- **Wireshark** ([wireshark.org](https://www.wireshark.org)) capture et décode le trafic réseau, paquet par paquet. C'est l'outil qui montre si une connexion chiffre vraiment ses données, vers quelle adresse elle parle, et quel protocole elle utilise. L'analyse de captures réseau est un grand classique des objectifs du **CySA+** et du **Security+**.

## Mardi : comprendre ce qu'on a trouvé

Dans une capture, l'équipe repère une chaîne de caractères illisible. Troisième question : que cache cet encodage ?

- **CyberChef** ([créé par le GCHQ](https://github.com/gchq/CyberChef)) est décrit par ses auteurs comme le « couteau suisse cyber ». On y empile des opérations — décodage Base64, déchiffrement, décompression, extraction d'adresses — pour transformer une donnée brute en quelque chose de lisible, sans écrire une ligne de code. Tout se passe dans le navigateur, hors ligne si besoin.

Un fichier suspect a été téléchargé par le poste compromis. Quatrième question : est-il déjà connu comme malveillant ?

- **VirusTotal** ([virustotal.com](https://www.virustotal.com)) compare un fichier ou une URL à des dizaines de moteurs antivirus et bases de réputation. Un résultat « propre » n'est pas une garantie, mais un fichier signalé par vingt moteurs ne laisse plus de doute. On y soumet une empreinte (hash) plutôt que le fichier lui-même quand celui-ci contient des données sensibles.

Le fichier n'est reconnu par personne. Cinquième question : que fait-il, exactement ?

- **Ghidra** ([écrit par la NSA](https://github.com/NationalSecurityAgency/ghidra)) est une plateforme de rétro-ingénierie : elle désassemble et décompile un programme pour en lire la logique sans avoir le code source. C'est l'outil qui permet de comprendre le comportement d'un logiciel malveillant inconnu. La rétro-ingénierie et l'analyse de maliciels relèvent du **CySA+** et, plus largement, des certifications avancées comme **SecurityX** et le **CISSP**.

> [!exemple] Chez Boréal, Ghidra révèle que le fichier contacte une adresse codée en dur et attend des commandes : c'est une porte dérobée. CyberChef sert alors à décoder l'adresse dissimulée, et Wireshark confirme la connexion sortante dans les captures. Trois outils gratuits, une chaîne d'analyse complète.

## Mercredi : l'autorisation, l'étape qu'on ne saute pas

L'incident est compris. Avant de tester activement l'infrastructure pour mesurer l'ampleur de l'exposition, Boréal fait signer une **autorisation écrite** par une personne habilitée, qui fixe le périmètre exact, les horaires et les limites du test.

> [!attention] En France, tester un système informatique sans autorisation écrite est un délit, même animé de bonnes intentions (Code pénal, [article 323-1](/blog/cadre-legal-tests-intrusion)). Les outils des jours suivants sont offensifs : ils ne se lancent que sur un périmètre explicitement autorisé par le propriétaire. Pour s'entraîner légalement, on utilise des cibles prévues pour cela, comme [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/) ou la [Web Security Academy de PortSwigger](https://portswigger.net/web-security).

## Jeudi : cartographier avant d'agir

Le périmètre est signé. Sixième question : avec quoi travailler, et qu'est-ce qui est exposé ?

- **Kali Linux** ([kali.org](https://www.kali.org)) est une distribution Linux qui réunit, préinstallés, les outils d'audit de sécurité. Elle évite d'assembler soi-même un environnement de test et sert de poste de travail à l'auditeur.
- **Nmap** ([nmap.org](https://nmap.org)) cartographie un réseau : quelles machines répondent, quels ports sont ouverts, quels services et quelles versions tournent derrière. C'est la reconnaissance de base de tout test d'intrusion, et un outil nommé dans les objectifs du **PenTest+** et du **Security+**.

## Vendredi : tester et prouver, dans les règles

La carte est dressée. Septième question : ces services exposés sont-ils réellement exploitables ?

- **Burp Suite** ([portswigger.net](https://portswigger.net/burp)) est un proxy d'interception web : il se place entre le navigateur et l'application pour lire, modifier et rejouer les requêtes. C'est l'outil central des tests d'intrusion web (injections, contrôles d'accès, sessions), au programme du **PenTest+**.
- **Metasploit** ([metasploit.com](https://www.metasploit.com)) est un cadre d'exploitation : il regroupe des modules qui prouvent qu'une vulnérabilité est exploitable, en obtenant par exemple un accès de démonstration. Dans un test maîtrisé, l'exploitation reste minimale et sert uniquement à apporter la preuve, jamais à causer de dommage. Metasploit est, lui aussi, cité par le **PenTest+**.

Au bout de la semaine, Boréal a détecté le problème (lundi), compris le maliciel (mardi), cadré le test (mercredi), cartographié l'exposition (jeudi) et prouvé la faille pour la corriger (vendredi) — avec un budget logiciel de zéro euro.

## À retenir

- Deux outils majeurs sont issus d'agences de renseignement : Ghidra (NSA) et CyberChef (GCHQ), tous deux gratuits.
- Un incident suit un ordre logique : détecter, analyser, cadrer, cartographier, puis tester.
- Have I Been Pwned, Wireshark, CyberChef et VirusTotal servent à la **défense et l'analyse** ; Nmap, Burp Suite et Metasploit sont **offensifs** et exigent une autorisation écrite.
- Plusieurs de ces outils sont au programme du Security+, du CySA+ et du PenTest+ : les connaître sert autant à la pratique qu'à la certification.
- L'autorisation écrite n'est pas une formalité : c'est elle qui rend un test légal.

## Quiz

?? Quel outil gratuit a été développé par la NSA pour la rétro-ingénierie ?
- [ ] Wireshark
- [x] Ghidra
- [ ] Nmap
=> Ghidra, publié par la NSA, désassemble et décompile un programme pour en comprendre le comportement sans le code source.

?? À quel moment d'un test intervient l'autorisation écrite ?
- [ ] Après l'exploitation, pour couvrir les résultats
- [x] Avant tout test actif, pour en fixer le périmètre et les limites
- [ ] Seulement si une faille est trouvée
=> Rien d'offensif ne se lance sans autorisation écrite préalable : tester sans accord est un délit (Code pénal, art. 323-1).

?? Que permet de faire Wireshark ?
- [x] Capturer et décoder le trafic réseau paquet par paquet
- [ ] Décompiler un programme en code lisible
- [ ] Comparer un fichier à des moteurs antivirus
=> Wireshark analyse le trafic réseau ; la décompilation est le rôle de Ghidra et la réputation de fichiers celui de VirusTotal.

?? Parmi ces outils, lequel est offensif et ne doit servir que sur un périmètre autorisé ?
- [ ] Have I Been Pwned
- [ ] CyberChef
- [x] Metasploit
=> Metasploit est un cadre d'exploitation : il prouve qu'une faille est exploitable et ne s'emploie que sur une cible qu'on est autorisé à tester.
