import {buscarItem} from "./catalogo.js";

export default class Inventario{
    constructor(dinero=10) {
        this.items = [];
        this.invPines = [];
        this.dinero = dinero;
        this.sulfur = 0;
        this.loadSulfur();
        this.currentBallSkin = 0;
        this.ballSkinRotates = true;

        this.loadRotation();
        this.loadSelection();
    }


    // Añadir item
    addItem(id,color = null){
        const item = buscarItem(id);
        if (item.textura == "Aura"){
            if(color != null)item.colorFrame = color;
            else item.colorFrame = Phaser.Math.Between(0, 15);
            this.items.push(item);   // { id, frame, info, textura }
        }
        else this.invPines.push(item)
    }

    // Consultar si un item está en el inventario, devuelve true o false
    hasItem(id){
        return this.items.some(item => item.id === id) || this.invPines.some(pin => pin.id === id);
}

    //quitar un item del inventario
    removeItem(item){
        const indice = this.items.indexOf(item);
        if (indice === -1) return false;
        this.items.splice(indice, 1);
        return true;
    }

    // Tanto para ganar como perder dinero, si es perder entonces será negativo
    modifyMoney(numero){
        this.dinero += numero;
    }

    // Devuelve la cantidad de dinero que tiene el jugaddor
    checkMoney(){
        return this.dinero;
    }

    // Añade o resta una cantidad a tu sulfur y se asegura de guardarlo
    modifySulfur(num){
        this.sulfur += num;
        this.saveSulfur();
    }

    // Devuelve tu cantidad de sulfur
    checkSulfur(){
        return this.sulfur;
    }

    // Guarda de forma persistente la cantidad de sulfur que tenga el usuario
    saveSulfur(){
        localStorage.setItem('sulfurValue', this.sulfur);
    }

    //Carga la cantidad de sulfur del usuario
    loadSulfur(){
        let sulfurLoadTry = localStorage.getItem('sulfurValue');
        if (sulfurLoadTry !== null) this.sulfur = parseInt(sulfurLoadTry);
        else this.sulfur = 0;

    }

    //Resetea la cantidad de sulfuro del usuario
    resetSulfur(){
        this.sulfur = 0;
        this.saveSulfur();
    }

    //Reinica el inventario para comenzar una nueva partida
    resetInventoryGame(){
        this.dinero = 0;
        this.items.length = 0;
        this.invPines.length = 0;
    }

    setBallSkin(number){
        this.currentBallSkin = number;
    }

    returnBallSkin(){
        return this.currentBallSkin;
    }

    setBallSkinRotates(a){
        this.ballSkinRotates = a;
    }

    returnBallSkinRotates(){
        return this.ballSkinRotates;
    }

    //Devuelve una lista con los objetos del inventario pero en un orden to random
    getRandomItems(){
        const itemsAleatorios = [...this.items];

        for (let i = itemsAleatorios.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [itemsAleatorios[i], itemsAleatorios[j]] =[itemsAleatorios[j], itemsAleatorios[i]];
        }

        return itemsAleatorios;
    }

    //Devuelve una lista con los objetos del inventario de pines pero en un orden to random 
    getRandomItemsPinVersion(){
        const itemsAleatorios = [...this.invPines];

        for (let i = itemsAleatorios.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [itemsAleatorios[i], itemsAleatorios[j]] =[itemsAleatorios[j], itemsAleatorios[i]];
        }

        return itemsAleatorios;
    }

    gastarSulfur(cantidad) {
        if (this.sulfur < cantidad) return false;

        this.sulfur -= cantidad;
        this.saveSulfur();
        return true;
    }

    loadSelection(){
        const read = localStorage.getItem('skinSelected');
        if(read) this.currentBallSkin = read;
        else{
            this.currentBallSkin = 0;
            this.saveSelection();
        }
    }

    loadRotation(){
        const read = localStorage.getItem('rotatesSkin');
        this.ballSkinRotates = read === "true";        
    }

    saveSelection(){
        localStorage.setItem('skinSelected', this.currentBallSkin);
    }

}