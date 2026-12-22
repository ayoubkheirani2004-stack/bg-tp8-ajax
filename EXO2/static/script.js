"use strict";
// logique AJAX (slides 11 à 18)

let httpRequest; // objet XMLHttpRequest partagé entre getData et doAfficherData
let table;       // tableau HTML courant

// Slide 15 : envoi de la requête AJAX
function getData() {
    // Etape 1 : j'instancie l'objet XMLHttpRequest
    httpRequest = new XMLHttpRequest();

    // Etape 2 : je paramètre ma requête HTTP (méthode GET, route /getData)
    httpRequest.open('GET', '/getData');

    // Etape 3 : quoi faire quand la réponse arrive (la requête n'est pas encore envoyée)
    httpRequest.onreadystatechange = doAfficherData;

    // Etape 4 : envoyer la requête
    httpRequest.send();
}

// Slide 16 : traitement de la réponse
function doAfficherData() {
    // Etape 1 : la requête est-elle terminée ?
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // Etape 2 : traiter la réponse
        if (httpRequest.status === 200) {
            // Etape 3 : extraire le contenu de la réponse (texte JSON)
            const reponse = httpRequest.responseText;

            // Etape 4 : parser le JSON en tableau JS nommé persons
            const persons = JSON.parse(reponse);

            // Etape 5 : créer un élément TABLE (avec son en-tête)
            table = createTable();

            // Etape 6 : une ligne <tr> par personne
            for (const person of persons) {
                insertRow(person, table);
            }
            document.body.append(table);
        } else {
            // Données non reçues
            alert('Petit soucis');
        }
    }
}

// Slide 17 : création du tableau et de son en-tête
function createTable() {
    // Si le tableau existe déjà, on le supprime (évite d'empiler les tableaux)
    if (table) table.remove();

    // Création du tableau
    const newTable = document.createElement("table");
    newTable.setAttribute("border", 1);

    // Création de la ligne d'en-têtes
    const row = document.createElement("tr");
    const th_id     = document.createElement("th");
    const th_nom    = document.createElement("th");
    const th_prenom = document.createElement("th");
    const th_points = document.createElement("th");

    th_id.innerText     = "Id";
    th_nom.innerText    = "Nom";
    th_prenom.innerText = "Prénom";
    th_points.innerText = "Points";

    row.append(th_id);
    row.append(th_nom);
    row.append(th_prenom);
    row.append(th_points);
    newTable.append(row);

    return newTable;
}

// Slide 18 : insertion d'une ligne de données
function insertRow(person, table) {
    // Création d'une ligne
    const row = document.createElement("tr");

    // Création des colonnes
    const td_id     = document.createElement("td");
    const td_nom    = document.createElement("td");
    const td_prenom = document.createElement("td");
    const td_points = document.createElement("td");

    td_id.innerText     = person["id"];
    td_nom.innerText    = person["nom"];
    td_prenom.innerText = person["prenom"];
    td_points.innerText = person["points"];

    row.append(td_id);
    row.append(td_nom);
    row.append(td_prenom);
    row.append(td_points);

    table.append(row);
}