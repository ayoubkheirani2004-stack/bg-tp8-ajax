# E Tester le service avec ARC (ou Postman / Thunder Client / curl)
Serveur Flask lancé sur le port 5000 + MySQL démarré. Utiliser http (pas https).

| Endpoint | Méthode | Body (x-www-form-urlencoded) | Statut attendu |
|---|---|---|---|
| http://127.0.0.1:5000/api/persons | GET | - | 200 OK + JSON |
| http://127.0.0.1:5000/api/persons | POST | valNom=ROBIN, valPrenom=HOOD, valPoints=17 | 201 CREATED + [{"id": 5}] |
| http://127.0.0.1:5000/api/persons/5 | PUT | valNom=SUN, valPrenom=SHINE, valPoints=80 | 200 OK "Record updated" |
| http://127.0.0.1:5000/api/persons/5 | DELETE | - | 204 NO CONTENT |

Après chaque test : SELECT * FROM person; dans MySQL.

## Équivalent curl
curl http://127.0.0.1:5000/api/persons
curl -X POST   -d "valNom=ROBIN&valPrenom=HOOD&valPoints=17" http://127.0.0.1:5000/api/persons
curl -X PUT    -d "valNom=SUN&valPrenom=SHINE&valPoints=80"  http://127.0.0.1:5000/api/persons/5
curl -X DELETE http://127.0.0.1:5000/api/persons/5