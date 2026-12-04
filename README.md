# biblio_tool (my-biblio-tool)

<!-- TODO GLOBAL
- PWA mobile:
  - Bouton filter qui doit prendre toute la largeur
  - limiter text overflow pour le tree project
  - breadcrumb always display on slide down
  - augmenter la taille police du treeproject
- Définir un forfait gratuit / payant :
  - Afficher l'état des usages vision API / firestore / cloudinary
  - Définir des statuts de plan: Free / Prenium / Max
- Cloudinray: remove image si quote est correcte
- Retirer l'option d'ajout d'un projet pour le MVP
- Faire la description du tuto
- Reprendre la biblio pour finaliser
- Possibilité de tout extraire en fichier excel ou word (optionnal)
 -->

## Firestore

Keep CRUD function in useFirestore but limit to some. Limitation on free plan to use 50 000 read & write call !
If call 100 references on load, one user cost already 100 reads

## Deploy

Npm run build:pwa => comit & push to repo => auto deploy on Render

Otherwise the web app is not updated !

## Electron

Dev sous electron avec script pour le dev et le build dans `package.json`

### Build de l'application

Sous window aller dans `system` et activer `mode developer` avant d'utiliser `npm run build:electron`

le build d'electron, crée un dossier associé dans `dist/electron/packaged` avec un fichier ...Setup.exe pour une installation en local, il y a juste besoin de distribuer ce fichier pour une installation locale (ainsi que chrome-screenshot pour l'installation de l'extension)

## Extension chrome-screenshot

/!\ Id de chrome est définie lors de l'installation manuelle, a adapté quand il est installé. Si extension est public, alors l'id sera unique

Dev on extension: need to compile popup.ts to .js, :

- open integrated terminal on **chrome-screenshot** folder
- npx tsc
- reload extension inside chrome
- reload chrome page to update

It's the extension used to extract text from copy or from image capture and to integrate directly to quote folder

- Si Biblio Tool est ouvert dans Chrome : communication avec l'onglet et utilisation de Firebase Auth.
- Si Biblio Tool est ouvert dans Electron : communication avec le serveur local et utilisation de Firebase Auth dans Electron.

_requirement:_

- Install extension:
  - manage extension _ developper mode _ load unpacked \_ select the folder _chrome-extension_
- The tab biblio_tool must be opened with the right reference to add quote
- CTRL + SHIFT + X to extract from image /!\ it use Vision API
- SELECT TEXT _ COPY LEFT CLICK _ CTRL + SHIFT + Q to send to the app

No need the id of the extension. On click on the extension, it will detect if the app is open in a tab => if open = connected otherwise is disconnected

## Cloud Vision API & CLE GOOGLE SUR g.gXXXX

app: my-biblio
c'est elle qui est connecté à firebase

Text_detection (used here) => 1000 request free / months
1.5$ next 1000 requests

Document_Text_detection => for hand writing or more condense text like PDF => not used here yet

## Documentation

### Reference TAG

Pour donner un tag a une référence et ainsi classer celle-ci dans une catégorie. Par exemple, si je travaille sur 2 projets différents, je peux inclure un tag pour associer la ref à un des 2 projets ou plusieurs projets

## DOI & ISBN search

Certain type de références peuvent avoir un DOI et/ou un ISBN, dans la fonction de recherche on va donc intégrer les 2.

Recherche d'abord le DOI, si tu ne trouves rien recherche l'ISBN

C'est à l'utilisateur de bien choisir sa catégorie pour qu'ensuite le formulaire match.

### Test ISBN and DOI

### article

10.1186/2192-5372-3-4
10.1177/0309132519898254
10.1080/03066150.2025.2528861
10.1080/14649365.2022.2055778

#### book

978-0299326104
9781522968122
8408052942

#### report

10.1787/01820d6d-en

#### book chapter

#### conference paper

10.1109/ICE.2019.8792640

#### dissertation

10.25772/0H24-X154

### Add type reference

book, article, report done !

1- Ajout type dans citation
2- Ajout de la ref dans le style Chicago, MLA, APA... de formatReference
3- Ajout computed de la props concerné si existe
4- Ajuster les styles
5- Ajout de la props à citationHtml

### format style

#### Chicago

##### book

Baird, Ian G. 2020. Rise of the Brao: Ethnic Minorities in Northeastern Cambodia during Vietnamese Occupation. University of Wisconsin Press.

##### article

Dorkenoo, Kelly, and Phasy Res. 2025. “On The Production of Climate-related Loss: Land Dispossession, Indebtedness, and Climate Change in Northeastern Cambodia.” The Journal of Peasant Studies, August, 1–30. https://doi.org/10.1080/03066150.2025.2528861.

Ashta, Arvind, Mawuli Couchoro, and Abu Saleh Musa. 2014. “Dialectic evolution through the social innovation process: from microcredit to microfinance.” Journal of Innovation and Entrepreneurship 3 (1): 4. https://doi.org/10.1186/2192-5372-3-4.

##### report

_PISA 2022 Technical report_. 2024. _Programme for International Student Assessment/Internationale Schulleistungsstudie_. https://doi.org/10.1787/01820d6d-en.

##### book chapter

Doe, Jane B. 2021. "Quantum Realities." In Advances in Modern Physics, edited by John A. Smith and Emily R. Lee, 101–125. New York: Oxford University Press. https://doi.org/10.1234/qm2021.

##### conference paper

Heinzelmann, Nicolai, and Guido H. Baltes. 2019. “In search of synergies between corporate entrepreneurship activities: a literature review and research agenda.” journalName 1 (June): 1–9. https://doi.org/10.1109/ice.2019.8792640.

##### dissertation

Johnson, Michael T. 2019. Machine Learning Approaches for Climate Prediction. PhD diss., University of California, Berkeley. https://doi.org/10.1234/mlcp2019.

#### APA

Baird, I. G. (2020). Rise of the Brao: Ethnic Minorities in Northeastern Cambodia during Vietnamese Occupation. University of Wisconsin Press.

Dorkenoo, K., & Res, P. (2025). On The Production of Climate-related Loss: Land Dispossession, Indebtedness, and Climate Change in Northeastern Cambodia. The Journal of Peasant Studies, 1–30. https://doi.org/10.1080/03066150.2025.2528861

Ashta, A., Couchoro, M., & Musa, A. S. (2014). Dialectic evolution through the social innovation process: from microcredit to microfinance. Journal of Innovation and Entrepreneurship, 3(1), 4. https://doi.org/10.1186/2192-5372-3-4

PISA 2022 Technical report. (2024). In _Programme for international student assessment/Internationale Schulleistungsstudie_. https://doi.org/10.1787/01820d6d-en

Doe, J. B. (2021). Quantum realities. In J. A. Smith & E. R. Lee (Eds.), Advances in modern physics (pp. 101–125). Oxford University Press. https://doi.org/10.1234/qm2021

Heinzelmann, N., & Baltes, G. H. (2019). In search of synergies between corporate entrepreneurship activities: a literature review and research agenda. journalName, 1, 1–9. https://doi.org/10.1109/ice.2019.8792640

##### dissertation

Johnson, M. T. (2019). Machine learning approaches for climate prediction (Doctoral dissertation, University of California, Berkeley). https://doi.org/10.1234/mlcp2019

#### MLA

Baird, Ian G. Rise of the Brao: Ethnic Minorities in Northeastern Cambodia during Vietnamese Occupation. University of Wisconsin Press, 2020.

Dorkenoo, Kelly, and Phasy Res. “On The Production of Climate-related Loss: Land Dispossession, Indebtedness, and Climate Change in Northeastern Cambodia.” The Journal of Peasant Studies, Aug. 2025, pp. 1–30. https://doi.org/10.1080/03066150.2025.2528861.

Ashta, Arvind, et al. “Dialectic evolution through the social innovation process: from microcredit to microfinance.” Journal of Innovation and Entrepreneurship, vol. 3, no. 1, Jan. 2014, p. 4. https://doi.org/10.1186/2192-5372-3-4.

“PISA 2022 Technical report.” _Programme for international student assessment/Internationale Schulleistungsstudie_, 2024, https://doi.org/10.1787/01820d6d-en.

Doe, Jane B. "Quantum Realities." Advances in Modern Physics, edited by John A. Smith and Emily R. Lee, Oxford University Press, 2021, pp. 101-125. https://doi.org/10.1234/qm2021.

Heinzelmann, Nicolai, and Guido H. Baltes. “In search of synergies between corporate entrepreneurship activities: a literature review and research agenda.” journalName, vol. 1, June 2019, pp. 1–9. https://doi.org/10.1109/ice.2019.8792640.

##### dissertation

Porter, Carolyn. “DANTE GABRIEL ROSSETTI AND THE ITALIAN RENAISSANCE: ENVISIONING AESTHETIC BEAUTY AND THE PAST THROUGH IMAGES OF WOMEN.” journalName, Jan. 2010, https://doi.org/10.25772/0h24-x154.
