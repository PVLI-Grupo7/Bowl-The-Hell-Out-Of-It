import Pin from "../Pin.js";
//Este pin no estoy muy seguro de como funciona, en el gdd pone: Añade 1 pin extra a la puntuación por cada otro pin que haya sido tirado en ese lanzamiento, con un máximo de 5 
//De todas formas creo que la implementacion de este seria mejor hacerla desde el sistema de puntos así que ahora mismo no puedo
export default class MatryoshkaPin extends Pin{
    constructor(scene,x,y,texture,witdh,height){
        super(scene, x, y, texture,witdh,height,null,4);

        this.scoreAddedPerPin = 1;
        this.scoreAddedLimit = 5;

    }

    //Tras decirle al pin cuantos otros pines tirados hay devuelve cuanto tiene que sumarle a la puntuacion
    returnExtraScore(pins){
        let score = 0;
        for (let a = 0; a < pins; a++){
            if (score < this.scoreAddedLimit) score += this.scoreAddedPerPin;
            else a = pins;
        }
        return score;
    }
}