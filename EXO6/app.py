#  Service Web REST pour la table PERSON  -- slides 22 à 27
# Prérequis : pip install flask flask-mysql
from flask import Flask, render_template, request, jsonify, make_response
from flaskext.mysql import MySQL

app = Flask(__name__)

# Configuration du connecteur MySQL  slide 24
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = ''
app.config['MYSQL_DATABASE_DB'] = 'db_persons'
mysql = MySQL()
mysql.init_app(app)

# Route "/" : retourne la template index.html (Exo 5, slide 45)
@app.route('/')
def index():
    return render_template('index.html')

#  Endpoint de CONSULTATION : GET /api/persons -> 200 (slide 24) 
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL SELECT
    cursor.execute("SELECT id, nom, prenom, points FROM person")

    # Préparer le JSON : noms de colonnes + lignes
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]
    cursor.close()
    conn.close()

    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    # Envoi des données sous format JSON avec le statut 200
    return make_response(jsonify(json_data), 200)


# Endpoint d'INSERTION : POST /api/persons -> 201 (slide 25) 
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Récupération des données du formulaire 
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Récupérer le max ID (0 si la table est vide)
    cursor.execute("SELECT max(id) FROM person")
    max_ID = cursor.fetchall()[0][0] or 0
    new_ID = max_ID + 1

    # Requête SQL INSERT 
    cursor.execute(
        "INSERT INTO person (id, nom, prenom, points) VALUES (%s, %s, %s, %s)",
        (new_ID, nom, prenom, points))
    # On confirme notre requête
    conn.commit()
    cursor.close()
    conn.close()

    # On retourne l'ID de la personne créée (utile côté JavaScript)
    json_data = [{'id': int(new_ID)}]
    return make_response(jsonify(json_data), 201)


#Endpoint de MISE A JOUR : PUT /api/persons/<id> -> 200 (slide 26)
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    # Récupération des données du formulaire
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL UPDATE
    cursor.execute(
        "UPDATE person SET nom=%s, prenom=%s, points=%s WHERE id=%s",
        (nom, prenom, points, id))
    conn.commit()
    cursor.close()
    conn.close()

    return make_response("Record updated", 200)


#  Endpoint de SUPPRESSION : DELETE /api/persons/<id> -> 204 (slide 27) 
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL DELETE
    cursor.execute("DELETE FROM person WHERE id=%s", (id,))
    conn.commit()
    cursor.close()
    conn.close()

    return make_response("Record deleted", 204)



if __name__ == '__main__':
    app.run(port=5000, debug=True)