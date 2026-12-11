import Pin from "../Pin.js";
//Este pin simplemente aumenta su puntuacion cada vez que es derribado
export default class ClonePin extends Pin{
    constructor(scene,x,y,texture,witdh,height){
        super(scene, x, y, texture,witdh,height,null,2);
        this.effectPostLaunch = true;
    }

    extraEffect(){
        this.score++;
    }
}