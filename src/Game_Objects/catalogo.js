//archivo para tener el catalogo de la tienda mas ordenado

export const listaBolo = [
    {id: "Bnom", frame: 0, info: "Bola normal"},
    {id: "Bcod", frame: 2, info: "Por cada pin derribado, +10% de conseguir\nuna copia de una bola en tu inventario duplicada"},
    {id: "Benv", frame: 4, info: "La mitad de la puntuación ganada con esta\nbola se resta a la puntuación necesaria para ganar"},
    {id: "Bgul", frame: 6, info: "Crece hasta el doble de su tamaño y rompe\nobstáculos"},
    {id: "Bira", frame: 5, info: "Explota al hacer contacto con obstáculos\nsólidos, rompiéndolos, o con pines, derribándolos"},
    {id: "Bluj", frame: 7, info: "Deja un rastro que acelera la velocidad\nde las siguientes bolas"},
    {id: "Bper", frame: 3, info: "Se vuelve intangible una vez al colisionar\ncon un obstáculo, incluido los pines"},
    {id: "Bsob", frame: 1, info: "La puntuación ganada con esta bola se\nmultiplica por un valor al azar entre 0.5 y 3.5"},
];

export const listaPin = [
    {id: "Pcom", frame: 0, info: "Pin normal"},
    {id: "Pdia", frame: 5, info: "+1 moneda por cada set en el que sea\nderribado hasta un máximo de 4"},
    {id: "Pdor", frame: 1, info: "Pin que vale el triple de uno normal"},
    {id: "Pmat", frame: 4, info: "Su valor aumenta en +1 por cada pin derribado\nen el lanzamiento hasta un máximo de 5"},
    {id: "Pmis", frame: 3, info: "Derriba otro pin que haya quedado en\npie tras el lanzamiento"},
    {id: "Pclo", frame: 2, info: "Aumenta en +1 su puntuación cada vez\nque es derribado"},
];

const TEXTURA_BOLO = "Aura";
const TEXTURA_PIN = "Pin_Sprite";

//devuelve un objeto que contiene {id, frame, info, textura} buscándolo a partir de su id
export function buscarItem(id) {
    const bolo = listaBolo.find(i => i.id === id);
    if (bolo) return {...bolo, textura: TEXTURA_BOLO};

    const pin = listaPin.find(i => i.id === id);
    if (pin) return {...pin, textura: TEXTURA_PIN};

    return null;
}
