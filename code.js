// Clases útiles

class Vector2 {
    constructor(x = 0, y = 0){
        this.x = x;
        this.y = y;
    }
    mas(v) {
        return new Vector2(
            this.x + v.x,
            this.y + v.y
        );
    }
    menos(v) {
        return new Vector2(
            this.x - v.x,
            this.y - v.y
        );
    }
    producto(value) {
        return new Vector2(
            this.x * value,
            this.y * value
        );
    }
    dividir(value){
        return new Vector2(
            this.x / value,
            this.y / value
        );
    }
    distancia(v) {
        return Math.hypot(
            this.x - v.x,
            this.y - v.y
        );
    }
    magnitud(){
        return Math.sqrt(this.x*this.x+this.y*this.y);
    }
    magnitudPorcentaje(){
        let magnitud = this.magnitud();
        return new Vector2(this.x/magnitud, this.y/magnitud);
    }
}

class RectDetecter {
    constructor(inicio = new Vector2(), tamaño = new Vector2()){
        this.inicio = inicio;
        this.tamaño = tamaño;
        this.inicioReal = inicio;
        this.tamañoReal = tamaño;
    }
    contieneMouse(v){
        return v.x > this.inicioReal.x && v.x < this.inicioReal.x+this.tamañoReal.x 
            && v.y > this.inicioReal.y && v.y < this.inicioReal.y+this.tamañoReal.y;
    }
    colisionandoConRect(inicio, tamaño){
        this.esqD = this.inicio.x+this.tamaño.x;
        let esqD = inicio.x+tamaño.x;
        this.esqA = this.inicio.y+this.tamaño.y;
        let esqA = inicio.y+tamaño.y;
        return ((this.inicio.x >= inicio.x && this.inicio.x <= esqD) || (this.esqD >= inicio.x && this.esqD <= esqD) || (this.inicio.x < inicio.x && this.esqD > esqD)) &&
            ((this.inicio.y >= inicio.y && this.inicio.y <= esqA) || (this.esqA >= inicio.y && this.esqA <= esqA) || (this.inicio.y < inicio.y && this.esqA > esqA));
    }
}

class Corriente{
    constructor(posicion = new Vector2(), funcion = 0, padre, fuente){
        this.posicion = posicion;
        this.funcion = funcion;
        this.colorDibujable = colorCorriente;
        this.padre = padre;
        this.fuente = fuente;
        this.boundingBox = new RectDetecter(
            this.posicion.menos(new Vector2(tamañoElectrico*0.5, tamañoElectrico*0.5)),
            new Vector2(tamañoElectrico, tamañoElectrico)
        );
    }
    dibujar(){
        ctx.beginPath();
        ctx.lineWidth = tamañoElectrico*2*cam.zoom;
        ctx.strokeStyle = this.colorDibujable;
        let posicionRelativa = posicionACamara(this.posicion);
        ctx.arc(posicionRelativa.x, posicionRelativa.y, tamañoElectrico*cam.zoom, 0, Math.PI  * 2, false);
        ctx.stroke();
        ctx.closePath();
    }
    enPantalla(tamaño){
        let mitad = tamañoElectrico*0.5;
        this.boundingBox.inicio.x = this.posicion.x - mitad;
        this.boundingBox.inicio.y = this.posicion.y - mitad;
        this.boundingBox.tamaño.x = tamañoElectrico;
        this.boundingBox.tamaño.y = tamañoElectrico;
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño);
    }
}

class CirculoUtil {
    constructor(posicion = new Vector2, entrada = true, funcion = 0, radio = 10, atadura = undefined, padre = undefined, salida = undefined, movible = true){
        this.posicion = posicion;
        this.radio = radio;
        this.funcion = funcion;
        this.entrada = entrada;
        this.salida = undefined;
        this.movible = movible;
        if (!entrada){
            this.salidaReferencia = undefined;
            if (salida){
                this.salidaReferencia = salida;
            }
        }else{
            this.entradaReferencia = undefined;
        }
        if (entrada){
            this.color = colorEntradas;
        }else{
            this.color = colorSalidas;
        }
        this.colorDibujable = this.color;
        if (atadura != undefined){
            this.atadura = atadura;
        }
        if (padre != undefined){
            this.padre = padre;
        }
        if (this.funcion != undefined){
            interactuable[funcion].push(this);
        }
        this.vectorRadio = new Vector2(this.radio*2, this.radio*2); 
        this.detector = new RectDetecter(posicion.menos(this.vectorRadio), this.vectorRadio.producto(2));
    }
    contieneMouse(v){
        return this.detector.contieneMouse(v);
    }
    async mover(v, solas = false){
        this.posicion = this.posicion.menos(v);
        this.detector.inicio = this.detector.inicio.menos(v);
        if (this.atadura != undefined && !solas){
            this.atadura.valor = this.atadura.valor.menos(v);
            this.padre.recalcularBoundingBox();
        }
    }
    moverFijo(v){
        this.posicion = v;
        this.detector.inicio = v.menos(this.vectorRadio);
        if (this.atadura != undefined){
            this.atadura.valor = v;
            this.padre.recalcularBoundingBox();
        }
    }
    dibujar(){
        ctx.beginPath();
        ctx.lineWidth = this.radio*2*cam.zoom;
        ctx.strokeStyle = this.colorDibujable;
        let posicionRelativa = posicionACamara(this.posicion);
        this.detector.inicioReal = posicionACamara(this.detector.inicio);
        this.detector.tamañoReal = this.detector.tamaño.producto(cam.zoom);
        ctx.arc(posicionRelativa.x, posicionRelativa.y, this.radio*cam.zoom, 0, Math.PI  * 2, false);
        ctx.stroke();
        ctx.closePath();
    }
    eliminar(){
        if (this.funcion != undefined && interactuable[this.funcion]){
            let propioIndice = interactuable[this.funcion].indexOf(this);
            if (propioIndice !== -1){
                interactuable[this.funcion].splice(propioIndice, 1);
            }
        }
    }
}

class Luz {
    constructor(posicion = new Vector2, funcion = 0, radio = 10, atadura = undefined, padre = undefined){
        this.posicion = posicion;
        this.radio = radio;
        this.funcion = funcion;
        this.activo = 0;
        this.color = colorApagado;
        this.colorDibujable = this.color;
        if (atadura != undefined){
            this.atadura = atadura;
        }
        if (padre != undefined){
            this.padre = padre;
        }
        interactuable[funcion].push(this);
        this.vectorRadio = new Vector2(this.radio*2, this.radio*2); 
        this.detector = new RectDetecter(posicion.menos(this.vectorRadio), this.vectorRadio.producto(2));
    }
    contieneMouse(v){
        return this.detector.contieneMouse(v);
    }
    mover(v, solas = false){
        this.posicion = this.posicion.menos(v);
        this.detector.inicio = this.detector.inicio.menos(v);
        if (this.atadura != undefined && !solas){
            this.atadura.valor = this.atadura.valor.menos(v);
            this.padre.recalcularBoundingBox();
        }
    }
    moverFijo(v){
        this.posicion = v;
        this.detector.inicio = v.menos(this.vectorRadio);
        if (this.atadura != undefined){
            this.atadura.valor = v;
            this.padre.recalcularBoundingBox();
        }
    }
    dibujar(){
        if (this.activo == 0){
            this.color = colorApagado;
        }else{
            this.color = colorPrendido;
        }
        this.colorDibujable = this.color;
        if (this.activo3Colores != undefined){
            let r = this.activo3Colores[0]*255;
            let g = this.activo3Colores[1]*255;
            let b = this.activo3Colores[2]*255;
            this.colorDibujable = "rgb("+r+","+g+","+b+")";
        }
        ctx.beginPath();
        ctx.lineWidth = this.radio*2*cam.zoom;
        ctx.strokeStyle = this.colorDibujable;
        let posicionRelativa = posicionACamara(this.posicion);
        this.detector.inicioReal = posicionACamara(this.detector.inicio);
        this.detector.tamañoReal = this.detector.tamaño.producto(cam.zoom);
        ctx.arc(posicionRelativa.x, posicionRelativa.y, this.radio*cam.zoom, 0, Math.PI  * 2, false);
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        ctx.lineWidth = 2*cam.zoom;
        ctx.strokeStyle = this.padre.colorDibujable;
        ctx.arc(posicionRelativa.x, posicionRelativa.y, this.radio*2*cam.zoom, 0, Math.PI  * 2, false);
        ctx.stroke();
        ctx.closePath();
    }
    eliminar(){
        if (this.funcion != undefined && interactuable[this.funcion]){
            let propioIndice = interactuable[this.funcion].indexOf(this);
            if (propioIndice !== -1){
                interactuable[this.funcion].splice(propioIndice, 1);
            }
        }
    }
}

class Lampara{
    constructor(inicio = new Vector2, final = new Vector2, grosor = 1, funcion = 0){
        this.inicio = {valor: inicio};
        this.final = {valor: final};
        this.estadoCorriente = [0];
        this.estado = [0];
        this.funcion = funcion;
        this.color = colorCable;
        this.colorDibujable = this.color;
        this.grosor = grosor;
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        nodos[funcion].push(this);
        interactuable[funcion].push(this);
        this.entradas = [new CirculoUtil(final, true, funcion, grosor/2.5, this.final, this)];
        this.salidas = [new Luz(inicio, funcion, grosor/1, this.inicio, this, true)];
    }
    recalcularBoundingBox(){
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
    }
    mover(v, conjuntoMovido){
        desconectarLimpiarMover(this, v, conjuntoMovido);
        this.inicio.valor = this.inicio.valor.menos(v);
        this.final.valor = this.final.valor.menos(v);
        this.recalcularBoundingBox();
        moverPinesYDesconectar(this, v, conjuntoMovido);
    }
    eliminar(){
        this.estaEliminado = true;
        desconectarTodosLosPines(this);
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].eliminar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].eliminar();
        }
        let propioIndice = nodos[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            nodos[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = interactuable[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            interactuable[this.funcion].splice(propioIndice, 1);
        }
    }
    dibujar(){
        this.salidas[0].activo = this.estado[0];
        ctx.beginPath();
        ctx.lineWidth = this.grosor * cam.zoom;
        if (this.estado[0] == 1){
            this.colorDibujable = colorCableConCorriente;
        }else{
            this.colorDibujable = this.color;
        }
        ctx.strokeStyle = this.colorDibujable;
        let posicionRelativaInicio = posicionACamara(this.inicio.valor);
        let posicionRelativaFinal = posicionACamara(this.final.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].dibujar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].dibujar();
        }
    }
    contieneMouse(p){
        let posCamara = posicionACamara(this.inicio.valor);
        let x1 = posCamara.x;
        let y1 = posCamara.y;
        posCamara = posicionACamara(this.final.valor);
        let x2 = posCamara.x;
        let y2 = posCamara.y;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const t = Math.max(0, Math.min(1,
            ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy)
        ));
        const cercaX = x1 + t * dx;
        const cercaY = y1 + t * dy;
        return Math.hypot(p.x - cercaX, p.y - cercaY) <= this.grosor*cam.zoom / 2;
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño);
    }
    async mandarAnimacionCorriente(f){
        return new Promise(resolve => {
            corrientesDibujables[this.funcion].push({
                nodo: crearCorriente(this.final.valor, this.funcion, this, f),
                final: this.inicio.valor,
                movimiento: this.inicio.valor.menos(this.final.valor).producto((1.0/delayElectrico)),
                padre: this,
                fuente: f,
                terminar: resolve
            });
        });
    }
    calcularSeñal(){
        this.estado = [...this.estadoCorriente];
        return this.estado;
    }
    async transformarCorriente(f){
        if (this.estado[0] == 1){
            await this.mandarAnimacionCorriente(f);
        }
    }
}

class Lampara3Colores{
    constructor(inicio = new Vector2, final = new Vector2, grosor = 1, funcion = 0, corte1 = undefined, corte2 = undefined, corte3 = undefined, corte4 = undefined, corte5 = undefined){
        this.inicio = {valor: inicio};
        this.final = {valor: final};
        this.corte1 = {valor: corte1};
        this.corte2 = {valor: corte2};
        this.corte3 = {valor: corte3};
        this.corte4 = {valor: corte4};
        this.corte5 = {valor: corte5};
        this.estadoCorriente = [0, 0, 0];
        this.estado = 0;
        this.funcion = funcion;
        if (corte1 == undefined){
            this.corte1.valor = new Vector2(final.x+50, final.y);
        }
        if (corte2 == undefined){
            this.corte2.valor = new Vector2(final.x-50, final.y);
        } 
        if (corte3 == undefined){
            this.corte3.valor = new Vector2(this.corte2.valor.x, final.y+20);
        }
        if (corte4 == undefined){
            this.corte4.valor = new Vector2(final.x, final.y+20);
        }
        if (corte5 == undefined){
            this.corte5.valor = new Vector2(this.corte1.valor.x, final.y+20);
        }
        this.color = colorCable;
        this.colorDibujable = this.color;
        this.grosor = grosor;
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        this.boundingBox2 = rectConLinea(this.corte2.valor, this.corte1.valor);
        this.boundingBox3 = rectConLinea(this.corte2.valor, this.corte3.valor);
        this.boundingBox4 = rectConLinea(this.final.valor, this.corte4.valor);
        this.boundingBox5 = rectConLinea(this.corte1.valor, this.corte5.valor);
        nodos[funcion].push(this);
        interactuable[funcion].push(this);
        this.entradas = [new CirculoUtil(this.corte3.valor, true, funcion, grosor/2.5, this.corte3, this),
            new CirculoUtil(this.corte4.valor, true, funcion, grosor/2.5, this.corte4, this),
            new CirculoUtil(this.corte5.valor, true, funcion, grosor/2.5, this.corte5, this)
        ];
        this.salidas = [new Luz(this.inicio.valor, funcion, grosor/1, this.inicio, this, true)];
        this.salidas[0].activo3Colores = this.estadoCorriente;
    }
    recalcularBoundingBox(){
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        this.boundingBox2 = rectConLinea(this.corte2.valor, this.corte1.valor);
        this.boundingBox3 = rectConLinea(this.corte2.valor, this.corte3.valor);
        this.boundingBox4 = rectConLinea(this.final.valor, this.corte4.valor);
        this.boundingBox5 = rectConLinea(this.corte1.valor, this.corte5.valor);
    }
    mover(v, conjuntoMovido){
        desconectarLimpiarMover(this, v, conjuntoMovido);
        this.inicio.valor = this.inicio.valor.menos(v);
        this.final.valor = this.final.valor.menos(v);
        this.corte1.valor = this.corte1.valor.menos(v);
        this.corte2.valor = this.corte2.valor.menos(v);
        this.corte3.valor = this.corte3.valor.menos(v);
        this.corte4.valor = this.corte4.valor.menos(v);
        this.corte5.valor = this.corte5.valor.menos(v);
        this.recalcularBoundingBox();
        moverPinesYDesconectar(this, v, conjuntoMovido);
    }
    eliminar(){
        this.estaEliminado = true;
        desconectarTodosLosPines(this);
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].eliminar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].eliminar();
        }
        let propioIndice = nodos[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            nodos[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = interactuable[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            interactuable[this.funcion].splice(propioIndice, 1);
        }
    }
    dibujar(){
        this.salidas[0].activo3Colores = this.estadoCorriente;
        ctx.beginPath();
        ctx.lineWidth = this.grosor * cam.zoom;
        if (this.estado == 1){
            this.colorDibujable = colorCableConCorriente;
        }else{
            this.colorDibujable = this.color;
        }
        ctx.strokeStyle = this.colorDibujable;
        let posicionRelativaInicio = posicionACamara(this.inicio.valor);
        let posicionRelativaFinal = posicionACamara(this.final.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        posicionRelativaInicio = posicionACamara(this.final.valor);
        posicionRelativaFinal = posicionACamara(this.corte1.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        posicionRelativaInicio = posicionACamara(this.final.valor);
        posicionRelativaFinal = posicionACamara(this.corte2.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        posicionRelativaInicio = posicionACamara(this.corte2.valor);
        posicionRelativaFinal = posicionACamara(this.corte3.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        posicionRelativaInicio = posicionACamara(this.final.valor);
        posicionRelativaFinal = posicionACamara(this.corte4.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        posicionRelativaInicio = posicionACamara(this.corte1.valor);
        posicionRelativaFinal = posicionACamara(this.corte5.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].dibujar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].dibujar();
        }
    }
    detectarClickEnLinea(p, x1, y1, x2, y2){
        const dx = x2 - x1;
        const dy = y2 - y1;
        const t = Math.max(0, Math.min(1,
            ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy)
        ));
        const cercaX = x1 + t * dx;
        const cercaY = y1 + t * dy;
        return Math.hypot(p.x - cercaX, p.y - cercaY) <= this.grosor*cam.zoom  / 2;
    }
    contieneMouse(p){
        let posCamara = posicionACamara(this.inicio.valor);
        let x1 = posCamara.x;
        let y1 = posCamara.y;
        posCamara = posicionACamara(this.final.valor);
        let x2 = posCamara.x;
        let y2 = posCamara.y;
        posCamara = posicionACamara(this.corte1.valor);
        let x2_2 = posCamara.x;
        let y2_2 = posCamara.y;
        posCamara = posicionACamara(this.corte2.valor);
        let x2_3 = posCamara.x;
        let y2_3 = posCamara.y;
        posCamara = posicionACamara(this.corte3.valor);
        let x2_4 = posCamara.x;
        let y2_4 = posCamara.y;
        posCamara = posicionACamara(this.corte4.valor);
        let x2_5 = posCamara.x;
        let y2_5 = posCamara.y;
        posCamara = posicionACamara(this.corte5.valor);
        let x2_6 = posCamara.x;
        let y2_6 = posCamara.y;
        return this.detectarClickEnLinea(p, x1, y1, x2, y2) || this.detectarClickEnLinea(p, x2, y2, x2_2, y2_2)
        || this.detectarClickEnLinea(p, x2, y2, x2_3, y2_3) || this.detectarClickEnLinea(p, x2_3, y2_3, x2_4, y2_4)
        || this.detectarClickEnLinea(p, x2, y2, x2_5, y2_5) || this.detectarClickEnLinea(p, x2_2, y2_2, x2_6, y2_6);
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño) || 
        this.boundingBox2.colisionandoConRect(cam.posicion, tamaño) || this.boundingBox3.colisionandoConRect(cam.posicion, tamaño) || 
        this.boundingBox4.colisionandoConRect(cam.posicion, tamaño) || this.boundingBox5.colisionandoConRect(cam.posicion, tamaño);
    }
    async mandarAnimacionCorriente(f){
        return new Promise(resolve => {
            corrientesDibujables[this.funcion].push({
                nodo: crearCorriente(this.final.valor, this.funcion, this, f),
                final: this.inicio.valor,
                movimiento: this.inicio.valor.menos(this.final.valor).producto((2.0/delayElectrico)),
                padre: this,
                fuente: f,
                terminar: resolve
            });
        });
    }
    async mandarAnimacionCorriente2(f){
        return Promise.all([
            new Promise(resolve => {
                corrientesDibujables[this.funcion].push({
                    nodo: crearCorriente(this.corte1.valor, this.funcion, this, f),
                    final: this.final.valor,
                    movimiento: this.final.valor.menos(this.corte1.valor).producto((2.0/delayElectrico)),
                    padre: this,
                    fuente: f,
                    terminar: resolve
                });
            }),
            new Promise(resolve => {
                corrientesDibujables[this.funcion].push({
                    nodo: crearCorriente(this.corte2.valor, this.funcion, this, f),
                    final: this.final.valor,
                    movimiento: this.final.valor.menos(this.corte2.valor).producto((2.0/delayElectrico)),
                    padre: this,
                    fuente: f,
                    terminar: resolve
                });
            })
        ]);
    }
    async mandarAnimacionCorriente3(f){
        return Promise.all([
            new Promise(resolve => {
                corrientesDibujables[this.funcion].push({
                    nodo: crearCorriente(this.corte3.valor, this.funcion, this, f),
                    final: this.corte2.valor,
                    movimiento: this.corte2.valor.menos(this.corte3.valor).producto((2.0/delayElectrico)),
                    padre: this,
                    fuente: f,
                    terminar: resolve
                });
            }),
            new Promise(resolve => {
                corrientesDibujables[this.funcion].push({
                    nodo: crearCorriente(this.corte4.valor, this.funcion, this, f),
                    final: this.final.valor,
                    movimiento: this.final.valor.menos(this.corte4.valor).producto((2.0/delayElectrico)),
                    padre: this,
                    fuente: f,
                    terminar: resolve
                });
            }),
            new Promise(resolve => {
                corrientesDibujables[this.funcion].push({
                    nodo: crearCorriente(this.corte5.valor, this.funcion, this, f),
                    final: this.corte1.valor,
                    movimiento: this.corte1.valor.menos(this.corte5.valor).producto((2.0/delayElectrico)),
                    padre: this,
                    fuente: f,
                    terminar: resolve
                });
            })
        ]);
    }
    calcularSeñal(){
        this.estado = Number(this.estadoCorriente[0] == 1 || this.estadoCorriente[1] == 1 || this.estadoCorriente[2] == 1);
        return [Number(this.estado)];
    }
    async transformarCorriente(f){
        if (this.estado == 1){
            await this.mandarAnimacionCorriente3(f);
            await this.mandarAnimacionCorriente2(f);
            await this.mandarAnimacionCorriente(f);
        }
    }
}

class Boton{
    constructor(posicion = new Vector2, funcion = 0, radio = 10, atadura = undefined, padre = undefined, constante = false){
        this.posicion = posicion;
        this.radio = radio;
        this.funcion = funcion;
        this.color = colorBotones;
        this.colorDibujable = this.color;
        this.constante = constante;
        if (constante){
            this.colorDibujable = colorBotonesFuente;
        }
        if (atadura != undefined){
            this.atadura = atadura;
        }
        if (padre != undefined){
            this.padre = padre;
        }
        interactuable[funcion].push(this);
        this.vectorRadio = new Vector2(this.radio*2, this.radio*2); 
        this.detector = new RectDetecter(posicion.menos(this.vectorRadio), this.vectorRadio.producto(2));
    }
    contieneMouse(v){
        return this.detector.contieneMouse(v);
    }
    mover(v, solas = false){
        this.posicion = this.posicion.menos(v);
        this.detector.inicio = this.detector.inicio.menos(v);
        if (this.atadura != undefined && !solas){
            this.atadura.valor = this.atadura.valor.menos(v);
            this.padre.recalcularBoundingBox();
        }
    }
    moverFijo(v){
        this.posicion = v;
        this.detector.inicio = v.menos(this.vectorRadio);
        if (this.atadura != undefined){
            this.atadura.valor = v;
            this.padre.recalcularBoundingBox();
        }
    }
    dibujar(){
        ctx.beginPath();
        ctx.lineWidth = this.radio*2*cam.zoom;
        ctx.strokeStyle = this.colorDibujable;
        let posicionRelativa = posicionACamara(this.posicion);
        this.detector.inicioReal = posicionACamara(this.detector.inicio);
        this.detector.tamañoReal = this.detector.tamaño.producto(cam.zoom);
        ctx.arc(posicionRelativa.x, posicionRelativa.y, this.radio*cam.zoom, 0, Math.PI  * 2, false);
        ctx.stroke();
        ctx.closePath();
    }
    eliminar(){
        if (this.funcion != undefined && interactuable[this.funcion]){
            let propioIndice = interactuable[this.funcion].indexOf(this);
            if (propioIndice !== -1){
                interactuable[this.funcion].splice(propioIndice, 1);
            }
        }
    }
}

class BotonAccionable{
    constructor(inicio = new Vector2, final = new Vector2, grosor = 1, funcion = 0, salida = undefined){
        this.inicio = {valor: inicio};
        this.final = {valor: final};
        this.activo = false;
        this.estadoCorriente = [0];
        this.estado = [0];
        this.funcion = funcion;
        this.color = colorCable;
        this.grosor = grosor;
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        nodos[funcion].push(this);
        interactuable[funcion].push(this);
        this.entradas = [new Boton(inicio, funcion, grosor/1, this.inicio, this)];
        this.salidas = [new CirculoUtil(final, false, funcion, grosor/2.5, this.final, this)];
    }
    recalcularBoundingBox(){
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
    }
    mover(v, conjuntoMovido){
        this.inicio.valor = this.inicio.valor.menos(v);
        this.final.valor = this.final.valor.menos(v);
        this.recalcularBoundingBox();
        moverPinesYDesconectar(this, v, conjuntoMovido);
    }
    eliminar(){
        this.estaEliminado = true;
        desconectarTodosLosPines(this);
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].eliminar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].eliminar();
        }
        let propioIndice = nodos[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            nodos[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = interactuable[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            interactuable[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = fuentesActivas.indexOf(this);
        if (propioIndice !== -1){
            fuentesActivas.splice(propioIndice, 1);
        }
    }
    dibujar(){
        ctx.beginPath();
        ctx.lineWidth = this.grosor * cam.zoom;
        ctx.strokeStyle = this.color;
        if (this.estado == 1){
            ctx.strokeStyle = colorCableConCorriente;
        }
        let posicionRelativaInicio = posicionACamara(this.inicio.valor);
        let posicionRelativaFinal = posicionACamara(this.final.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].dibujar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].dibujar();
        }
    }
    contieneMouse(p){
        let posCamara = posicionACamara(this.inicio.valor);
        let x1 = posCamara.x;
        let y1 = posCamara.y;
        posCamara = posicionACamara(this.final.valor);
        let x2 = posCamara.x;
        let y2 = posCamara.y;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const t = Math.max(0, Math.min(1,
            ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy)
        ));
        const cercaX = x1 + t * dx;
        const cercaY = y1 + t * dy;
        return Math.hypot(p.x - cercaX, p.y - cercaY) <= this.grosor*cam.zoom / 2;
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño);
    }
    async mandarAnimacionCorriente(f){
        return new Promise(resolve => {
            corrientesDibujables[this.funcion].push({
                nodo: crearCorriente(this.inicio.valor, this.funcion, this, f),
                final: this.final.valor,
                movimiento: this.final.valor.menos(this.inicio.valor).producto((1.0/delayElectrico)),
                padre: this,
                fuente: f,
                terminar: resolve
            });
        });
    }
    calcularSeñal(){
        this.estado = [Number(this.estadoCorriente[0])];
        return this.estado;
    }
    async transformarCorriente(f){
        if (this.estado == 1){
            await this.mandarAnimacionCorriente(f);
        }
    }
}

class Fuente{
    constructor(inicio = new Vector2, final = new Vector2, grosor = 1, funcion = 0, salida = undefined){
        this.inicio = {valor: inicio};
        this.final = {valor: final};
        this.estadoCorriente = [0];
        this.estado = [0];
        this.funcion = funcion;
        this.color = colorCable;
        this.grosor = grosor;
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        nodos[funcion].push(this);
        interactuable[funcion].push(this);
        this.entradas = [new Boton(inicio, funcion, grosor/1, this.inicio, this, true)];
        this.salidas = [new CirculoUtil(final, false, funcion, grosor/2.5, this.final, this)];
    }
    recalcularBoundingBox(){
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
    }
    mover(v, conjuntoMovido){
        this.inicio.valor = this.inicio.valor.menos(v);
        this.final.valor = this.final.valor.menos(v);
        this.recalcularBoundingBox();
        moverPinesYDesconectar(this, v, conjuntoMovido);
    }
    eliminar(){
        this.estaEliminado = true;
        desconectarTodosLosPines(this);
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].eliminar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].eliminar();
        }
        let propioIndice = nodos[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            nodos[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = interactuable[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            interactuable[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = fuentesActivas.indexOf(this);
        if (propioIndice !== -1){
            fuentesActivas.splice(propioIndice, 1);
        }
    }
    dibujar(){
        ctx.beginPath();
        ctx.lineWidth = this.grosor * cam.zoom;
        ctx.strokeStyle = this.color;
        if (this.estado == 1){
            ctx.strokeStyle = colorCableConCorriente;
        }
        let posicionRelativaInicio = posicionACamara(this.inicio.valor);
        let posicionRelativaFinal = posicionACamara(this.final.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].dibujar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].dibujar();
        }
    }
    contieneMouse(p){
        let posCamara = posicionACamara(this.inicio.valor);
        let x1 = posCamara.x;
        let y1 = posCamara.y;
        posCamara = posicionACamara(this.final.valor);
        let x2 = posCamara.x;
        let y2 = posCamara.y;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const t = Math.max(0, Math.min(1,
            ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy)
        ));
        const cercaX = x1 + t * dx;
        const cercaY = y1 + t * dy;
        return Math.hypot(p.x - cercaX, p.y - cercaY) <= this.grosor*cam.zoom / 2;
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño);
    }
    async mandarAnimacionCorriente(f){
        return new Promise(resolve => {
            corrientesDibujables[this.funcion].push({
                nodo: crearCorriente(this.inicio.valor, this.funcion, this, f),
                final: this.final.valor,
                movimiento: this.final.valor.menos(this.inicio.valor).producto((1.0/delayElectrico)),
                padre: this,
                fuente: f,
                terminar: resolve
            });
        });
    }
    calcularSeñal(){
        this.estado = [this.estadoCorriente[0]];
        return this.estado;
    }
    async transformarCorriente(f){
        if (this.estado == 1){
            await this.mandarAnimacionCorriente(f);
        }
    }
}

class Clock{
    constructor(inicio = new Vector2, final = new Vector2, grosor = 1, funcion = 0, frecuenciaHz = 1){
        this.inicio = {valor: inicio};
        this.final = {valor: final};
        this.activo = true;
        this.frecuenciaHz = (isFinite(frecuenciaHz) && frecuenciaHz > 0) ? Math.min(50, Math.max(0.05, frecuenciaHz)) : 1;
        this.tiempoAcumulado = 0;
        this.estadoCorriente = [0];
        this.estado = [0];
        this.funcion = funcion;
        this.color = colorCable;
        this.grosor = grosor;
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        nodos[funcion].push(this);
        interactuable[funcion].push(this);
        this.entradas = [new Boton(inicio, funcion, grosor * 1.35, this.inicio, this, true)];
        this.entradas[0].esClockBoton = true;
        this.salidas = [new CirculoUtil(final, false, funcion, grosor/2.5, this.final, this)];
        clocksActivos.push(this);
    }
    recalcularBoundingBox(){
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
    }
    mover(v, conjuntoMovido){
        this.inicio.valor = this.inicio.valor.menos(v);
        this.final.valor = this.final.valor.menos(v);
        this.recalcularBoundingBox();
        moverPinesYDesconectar(this, v, conjuntoMovido);
    }
    eliminar(){
        this.estaEliminado = true;
        desconectarTodosLosPines(this);
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].eliminar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].eliminar();
        }
        let propioIndice = nodos[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            nodos[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = interactuable[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            interactuable[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = clocksActivos.indexOf(this);
        if (propioIndice !== -1){
            clocksActivos.splice(propioIndice, 1);
        }
    }
    dibujar(){
        ctx.beginPath();
        ctx.lineWidth = this.grosor * cam.zoom;
        ctx.strokeStyle = this.estado[0] == 1 ? colorCableConCorriente : this.color;
        let posicionRelativaInicio = posicionACamara(this.inicio.valor);
        let posicionRelativaFinal = posicionACamara(this.final.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        const btn = this.entradas[0];
        btn.detector.inicioReal = posicionACamara(btn.detector.inicio);
        btn.detector.tamañoReal = btn.detector.tamaño.producto(cam.zoom);
        const radioPx = (btn.radio * 1.8) * cam.zoom;
        ctx.save();
        ctx.beginPath();
        ctx.arc(posicionRelativaInicio.x, posicionRelativaInicio.y, radioPx, 0, Math.PI * 2, false);
        if (!this.activo){
            ctx.fillStyle = "#64748b";
        }else if (this.estado[0] == 1){
            ctx.fillStyle = "#1890ff";
        }else{
            ctx.fillStyle = "#1e3a5f";
        }
        ctx.fill();
        ctx.lineWidth = Math.max(1.5, 2.5 * cam.zoom);
        ctx.strokeStyle = this.estado[0] == 1 ? "#bae7ff" : "#0f172a";
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = Math.max(1.2, 2.2 * cam.zoom);
        ctx.lineCap = "round";
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaInicio.x, posicionRelativaInicio.y - radioPx * 0.55);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        const anguloMin = this.estado[0] == 1 ? 0 : Math.PI * 0.65;
        ctx.lineTo(
            posicionRelativaInicio.x + Math.cos(anguloMin) * radioPx * 0.45,
            posicionRelativaInicio.y + Math.sin(anguloMin) * radioPx * 0.45
        );
        ctx.stroke();
        ctx.closePath();
        const fontSize = 12 * cam.zoom;
        if (fontSize >= 5){
            const freqTxt = (this.activo ? "" : "PAUSA ") + Number(this.frecuenciaHz.toFixed(2)) + " Hz";
            ctx.font = "bold " + fontSize + "px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.fillStyle = "#1e293b";
            ctx.fillText(freqTxt, posicionRelativaInicio.x, posicionRelativaInicio.y + radioPx + 4 * cam.zoom);
        }
        ctx.restore();
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].dibujar();
        }
    }
    contieneMouse(p){
        const btn = this.entradas[0];
        if (btn && btn.contieneMouse(p)) return true;
        let posCamara = posicionACamara(this.inicio.valor);
        let x1 = posCamara.x, y1 = posCamara.y;
        posCamara = posicionACamara(this.final.valor);
        let x2 = posCamara.x, y2 = posCamara.y;
        const dx = x2 - x1, dy = y2 - y1;
        const len2 = dx * dx + dy * dy;
        if (len2 === 0) return false;
        const t = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / len2));
        return Math.hypot(p.x - (x1 + t * dx), p.y - (y1 + t * dy)) <= this.grosor * cam.zoom / 2;
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño);
    }
    async mandarAnimacionCorriente(f){
        return new Promise(resolve => {
            corrientesDibujables[this.funcion].push({
                nodo: crearCorriente(this.inicio.valor, this.funcion, this, f),
                final: this.final.valor,
                movimiento: this.final.valor.menos(this.inicio.valor).producto((1.0/delayElectrico)),
                padre: this,
                fuente: f,
                terminar: resolve
            });
        });
    }
    calcularSeñal(){
        this.estado = [Number(this.estadoCorriente[0] == 1)];
        return this.estado;
    }
    async transformarCorriente(f){
        if (this.estado[0] == 1){
            await this.mandarAnimacionCorriente(f);
        }
    }
}

class Cable {
    constructor(inicio = new Vector2, final = new Vector2, grosor = 1, funcion = 0, salida = undefined){
        this.inicio = {valor: inicio};
        this.final = {valor: final};
        this.estadoCorriente = [0];
        this.estado = [0];
        this.funcion = funcion;
        this.color = colorCable;
        this.grosor = grosor;
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        nodos[funcion].push(this);
        interactuable[funcion].push(this);
        this.entradas = [new CirculoUtil(inicio, true, funcion, grosor/2.5, this.inicio, this)];
        this.salidas = [new CirculoUtil(final, false, funcion, grosor/2.5, this.final, this)];
    }
    recalcularBoundingBox(){
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
    }
    async mover(v, conjuntoMovido){
        desconectarLimpiarMover(this, v, conjuntoMovido);
        this.inicio.valor = this.inicio.valor.menos(v);
        this.final.valor = this.final.valor.menos(v);
        this.recalcularBoundingBox();
        moverPinesYDesconectar(this, v, conjuntoMovido);
    }
    eliminar(){
        this.estaEliminado = true;
        desconectarTodosLosPines(this);
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].eliminar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].eliminar();
        }
        let propioIndice = nodos[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            nodos[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = interactuable[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            interactuable[this.funcion].splice(propioIndice, 1);
        }
    }
    dibujar(){
        ctx.beginPath();
        ctx.lineWidth = this.grosor * cam.zoom;
        ctx.strokeStyle = this.color;
        if (this.estado[0] == 1){
            ctx.strokeStyle = colorCableConCorriente;
        }
        let posicionRelativaInicio = posicionACamara(this.inicio.valor);
        let posicionRelativaFinal = posicionACamara(this.final.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].dibujar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].dibujar();
        }
    }
    contieneMouse(p){
        let posCamara = posicionACamara(this.inicio.valor);
        let x1 = posCamara.x;
        let y1 = posCamara.y;
        posCamara = posicionACamara(this.final.valor);
        let x2 = posCamara.x;
        let y2 = posCamara.y;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const t = Math.max(0, Math.min(1,
            ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy)
        ));
        const cercaX = x1 + t * dx;
        const cercaY = y1 + t * dy;
        return Math.hypot(p.x - cercaX, p.y - cercaY) <= this.grosor*cam.zoom / 2;
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño);
    }
    async mandarAnimacionCorriente(f){
        return new Promise(resolve => {
            corrientesDibujables[this.funcion].push({
                nodo: crearCorriente(this.inicio.valor, this.funcion, this, f),
                final: this.final.valor,
                movimiento: this.final.valor.menos(this.inicio.valor).producto((1.0/delayElectrico)),
                padre: this,
                fuente: f,
                terminar: resolve
            });
        });
    }
    calcularSeñal(){
        this.estado = [...this.estadoCorriente];
        return this.estado;
    }
    async transformarCorriente(f){
        if (this.estado[0] == 1){
            await this.mandarAnimacionCorriente(f);
        }
    }
}

class Cable2Salidas{
    constructor(inicio = new Vector2, final = new Vector2, grosor = 1, funcion = 0, salida = undefined, corte1 = undefined, corte2 = undefined){
        this.inicio = {valor: inicio};
        this.final = {valor: final};
        this.corte1 = {valor: corte1};
        this.corte2 = {valor: corte2};
        this.estadoCorriente = [0];
        this.estado = [0, 0];
        if (corte1 == undefined){
            this.corte1.valor = new Vector2(final.x, final.y+50);
        }
        if (corte2 == undefined){
            this.corte2.valor = new Vector2(final.x, final.y-50);
        }
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        this.boundingBox2 = rectConLinea(this.final.valor, this.corte1.valor);
        this.boundingBox3 = rectConLinea(this.final.valor, this.corte2.valor);
        this.funcion = funcion;
        this.color = colorCable;
        this.grosor = grosor;
        nodos[funcion].push(this);
        interactuable[funcion].push(this);
        this.entradas = [new CirculoUtil(inicio, true, funcion, grosor/2.5, this.inicio, this)];
        this.salidas = [new CirculoUtil(this.corte1.valor, false, funcion, grosor/2.5, this.corte1, this), new CirculoUtil(this.corte2.valor, false, funcion, grosor/2.5, this.corte2, this)];
    }
    recalcularBoundingBox(){
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        this.boundingBox2 = rectConLinea(this.final.valor, this.corte1.valor);
        this.boundingBox3 = rectConLinea(this.final.valor, this.corte2.valor);
    }
    async mover(v, conjuntoMovido){
        desconectarLimpiarMover(this, v, conjuntoMovido);
        this.inicio.valor = this.inicio.valor.menos(v);
        this.final.valor = this.final.valor.menos(v);
        this.corte1.valor = this.corte1.valor.menos(v);
        this.corte2.valor = this.corte2.valor.menos(v);
        this.recalcularBoundingBox();
        moverPinesYDesconectar(this, v, conjuntoMovido);
    }
    eliminar(){
        this.estaEliminado = true;
        desconectarTodosLosPines(this);
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].eliminar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].eliminar();
        }
        let propioIndice = nodos[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            nodos[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = interactuable[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            interactuable[this.funcion].splice(propioIndice, 1);
        }
    }
    dibujar(){
        ctx.beginPath();
        ctx.lineWidth = this.grosor * cam.zoom;
        ctx.strokeStyle = this.color;
        if (this.estado[0] == 1){
            ctx.strokeStyle = colorCableConCorriente;
        }
        let posicionRelativaInicio = posicionACamara(this.inicio.valor);
        let posicionRelativaFinal = posicionACamara(this.final.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        posicionRelativaInicio = posicionACamara(this.final.valor);
        posicionRelativaFinal = posicionACamara(this.corte1.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        posicionRelativaInicio = posicionACamara(this.final.valor);
        posicionRelativaFinal = posicionACamara(this.corte2.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].dibujar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].dibujar();
        }
    }
    detectarClickEnLinea(p, x1, y1, x2, y2){
        const dx = x2 - x1;
        const dy = y2 - y1;
        const t = Math.max(0, Math.min(1,
            ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy)
        ));
        const cercaX = x1 + t * dx;
        const cercaY = y1 + t * dy;
        return Math.hypot(p.x - cercaX, p.y - cercaY) <= this.grosor*cam.zoom  / 2;
    }
    contieneMouse(p){
        let posCamara = posicionACamara(this.inicio.valor);
        let x1 = posCamara.x;
        let y1 = posCamara.y;
        posCamara = posicionACamara(this.final.valor);
        let x2 = posCamara.x;
        let y2 = posCamara.y;
        posCamara = posicionACamara(this.final.valor);
        let x1_2 = posCamara.x;
        let y1_2 = posCamara.y;
        posCamara = posicionACamara(this.corte1.valor);
        let x2_2 = posCamara.x;
        let y2_2 = posCamara.y;
        posCamara = posicionACamara(this.corte2.valor);
        let x2_3 = posCamara.x;
        let y2_3 = posCamara.y;
        return this.detectarClickEnLinea(p, x1, y1, x2, y2) || this.detectarClickEnLinea(p, x1_2, y1_2, x2_2, y2_2) || this.detectarClickEnLinea(p, x1_2, y1_2, x2_3, y2_3);
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño) || this.boundingBox2.colisionandoConRect(cam.posicion, tamaño) || this.boundingBox3.colisionandoConRect(cam.posicion, tamaño);
    }
    async mandarAnimacionCorriente(f){
        return new Promise(resolve => {
            corrientesDibujables[this.funcion].push({
                nodo: crearCorriente(this.inicio.valor, this.funcion, this, f),
                final: this.final.valor,
                movimiento: this.final.valor.menos(this.inicio.valor).producto((2.0/delayElectrico)),
                padre: this,
                fuente: f,
                terminar: resolve
            });
        });
    }
    async mandarAnimacionCorriente2(f){
        return Promise.all([
            new Promise(resolve => {
                corrientesDibujables[this.funcion].push({
                    nodo: crearCorriente(this.final.valor, this.funcion, this, f),
                    final: this.corte1.valor,
                    movimiento: this.corte1.valor.menos(this.final.valor).producto((2.0/delayElectrico)),
                    padre: this,
                    fuente: f,
                    terminar: resolve
                });
            }),
            new Promise(resolve => {
                corrientesDibujables[this.funcion].push({
                    nodo: crearCorriente(this.final.valor, this.funcion, this, f),
                    final: this.corte2.valor,
                    movimiento: this.corte2.valor.menos(this.final.valor).producto((2.0/delayElectrico)),
                    padre: this,
                    fuente: f,
                    terminar: resolve
                });
            })
        ]);
    }
    calcularSeñal(){
        this.estado = [Number(this.estadoCorriente[0]), Number(this.estadoCorriente[0])];
        return this.estado;
    }
    async transformarCorriente(f){
        if (this.estado[0] == 1){
            await this.mandarAnimacionCorriente(f);
            await this.mandarAnimacionCorriente2(f);
        }
    }
}

class Cable2Entradas{
    constructor(inicio = new Vector2, final = new Vector2, grosor = 1, funcion = 0, salida = undefined, corte1 = undefined, corte2 = undefined, serAnd = false){
        this.inicio = {valor: inicio};
        this.final = {valor: final};
        this.corte1 = {valor: corte1};
        this.corte2 = {valor: corte2};
        this.estadoCorriente = [0, 0];
        this.estado = [0];
        this.serAnd = serAnd;
        this.tAnimado = [0, 0, 0];
        if (corte1 == undefined){
            this.corte1.valor = new Vector2(final.x, final.y+50);
        }
        if (corte2 == undefined){
            this.corte2.valor = new Vector2(final.x, final.y-50);
        }
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        this.boundingBox2 = rectConLinea(this.final.valor, this.corte1.valor);
        this.boundingBox3 = rectConLinea(this.final.valor, this.corte2.valor);
        this.funcion = funcion;
        this.color = colorCable;
        if (serAnd){
            this.color = colorCableAnd;
        }
        this.grosor = grosor;
        nodos[funcion].push(this);
        interactuable[funcion].push(this);
        this.salidas = [new CirculoUtil(inicio, false, funcion, grosor/2.5, this.inicio, this)];
        this.entradas = [new CirculoUtil(this.corte1.valor, true, funcion, grosor/2.5, this.corte1, this), new CirculoUtil(this.corte2.valor, true, funcion, grosor/2.5, this.corte2, this)];
    }
    recalcularBoundingBox(){
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        this.boundingBox2 = rectConLinea(this.final.valor, this.corte1.valor);
        this.boundingBox3 = rectConLinea(this.final.valor, this.corte2.valor);
    }
    async mover(v, conjuntoMovido){
        desconectarLimpiarMover(this, v, conjuntoMovido);
        this.inicio.valor = this.inicio.valor.menos(v);
        this.final.valor = this.final.valor.menos(v);
        this.corte1.valor = this.corte1.valor.menos(v);
        this.corte2.valor = this.corte2.valor.menos(v);
        this.recalcularBoundingBox();
        moverPinesYDesconectar(this, v, conjuntoMovido);
    }
    eliminar(){
        this.estaEliminado = true;
        desconectarTodosLosPines(this);
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].eliminar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].eliminar();
        }
        let propioIndice = nodos[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            nodos[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = interactuable[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            interactuable[this.funcion].splice(propioIndice, 1);
        }
    }
    dibujar(){
        ctx.beginPath();
        ctx.lineWidth = this.grosor * cam.zoom;
        ctx.strokeStyle = this.color;
        if (this.estado == 1){
            ctx.strokeStyle = colorCableConCorriente;
        }
        let posicionRelativaInicio = posicionACamara(this.inicio.valor);
        let posicionRelativaFinal = posicionACamara(this.final.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        posicionRelativaInicio = posicionACamara(this.final.valor);
        posicionRelativaFinal = posicionACamara(this.corte1.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        posicionRelativaInicio = posicionACamara(this.final.valor);
        posicionRelativaFinal = posicionACamara(this.corte2.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].dibujar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].dibujar();
        }
    }
    detectarClickEnLinea(p, x1, y1, x2, y2){
        const dx = x2 - x1;
        const dy = y2 - y1;
        const t = Math.max(0, Math.min(1,
            ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy)
        ));
        const cercaX = x1 + t * dx;
        const cercaY = y1 + t * dy;
        return Math.hypot(p.x - cercaX, p.y - cercaY) <= this.grosor*cam.zoom  / 2;
    }
    contieneMouse(p){
        let posCamara = posicionACamara(this.inicio.valor);
        let x1 = posCamara.x;
        let y1 = posCamara.y;
        posCamara = posicionACamara(this.final.valor);
        let x2 = posCamara.x;
        let y2 = posCamara.y;
        posCamara = posicionACamara(this.final.valor);
        let x1_2 = posCamara.x;
        let y1_2 = posCamara.y;
        posCamara = posicionACamara(this.corte1.valor);
        let x2_2 = posCamara.x;
        let y2_2 = posCamara.y;
        posCamara = posicionACamara(this.corte2.valor);
        let x2_3 = posCamara.x;
        let y2_3 = posCamara.y;
        return this.detectarClickEnLinea(p, x1, y1, x2, y2) || this.detectarClickEnLinea(p, x1_2, y1_2, x2_2, y2_2) || this.detectarClickEnLinea(p, x1_2, y1_2, x2_3, y2_3);
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño) || this.boundingBox2.colisionandoConRect(cam.posicion, tamaño) || this.boundingBox3.colisionandoConRect(cam.posicion, tamaño);
    }
    async mandarAnimacionCorriente(f){
        if(this.tAnimado[2] == ultimoTiempo){
            return;
        }
        this.tAnimado[2] = ultimoTiempo;
        return new Promise(resolve => {
            corrientesDibujables[this.funcion].push({
                nodo: crearCorriente(this.final.valor, this.funcion, this, f),
                final: this.inicio.valor,
                movimiento: this.inicio.valor.menos(this.final.valor).producto((2.0/delayElectrico)),
                padre: this,
                fuente: f,
                terminar: resolve
            });
        });
    }
    async mandarAnimacionCorriente2(f){
        if (this.estadoCorriente[0] == 1 && this.estadoCorriente[1] == 1 && (this.tAnimado[0] < ultimoTiempo || this.tAnimado[1] < ultimoTiempo)){
            this.tAnimado[0] = ultimoTiempo;
            this.tAnimado[1] = ultimoTiempo;
            return Promise.all([
                new Promise(resolve => {
                    corrientesDibujables[this.funcion].push({
                        nodo: crearCorriente(this.corte1.valor, this.funcion, this, f),
                        final: this.final.valor,
                        movimiento: this.final.valor.menos(this.corte1.valor).producto((2.0/delayElectrico)),
                        padre: this,
                        fuente: f,
                        terminar: resolve
                    });
                }),
                new Promise(resolve => {
                    corrientesDibujables[this.funcion].push({
                        nodo: crearCorriente(this.corte2.valor, this.funcion, this, f),
                        final: this.final.valor,
                        movimiento: this.final.valor.menos(this.corte2.valor).producto((2.0/delayElectrico)),
                        padre: this,
                        fuente: f,
                        terminar: resolve
                    });
                })
            ]);
        }else if (this.estadoCorriente[0] == 1 && (this.tAnimado[0] < ultimoTiempo)){
            this.tAnimado[0] = ultimoTiempo;
            return Promise.all([
                new Promise(resolve => {
                    corrientesDibujables[this.funcion].push({
                        nodo: crearCorriente(this.corte1.valor, this.funcion, this, f),
                        final: this.final.valor,
                        movimiento: this.final.valor.menos(this.corte1.valor).producto((2.0/delayElectrico)),
                        padre: this,
                        fuente: f,
                        terminar: resolve
                    });
                })
            ]);
        }else if (this.estadoCorriente[1] == 1 && (this.tAnimado[1] < ultimoTiempo)){
            this.tAnimado[1] = ultimoTiempo;
            return Promise.all([
                new Promise(resolve => {
                    corrientesDibujables[this.funcion].push({
                        nodo: crearCorriente(this.corte2.valor, this.funcion, this, f),
                        final: this.final.valor,
                        movimiento: this.final.valor.menos(this.corte2.valor).producto((2.0/delayElectrico)),
                        padre: this,
                        fuente: f,
                        terminar: resolve
                    });
                })
            ]);
        }
        return;
    }
    calcularSeñal(){
        if (this.serAnd){
            this.estado = [Number(this.estadoCorriente[0] == 1 && this.estadoCorriente[1] == 1)];
        }else{
            this.estado = [Number(this.estadoCorriente[0] == 1 || this.estadoCorriente[1] == 1)];
        }
        return this.estado;
    }
    async transformarCorriente(f){
        if (this.estado == 1){
            await this.mandarAnimacionCorriente2(f);
            await this.mandarAnimacionCorriente(f);
        }
    }
}

class CableNot {
    constructor(inicio = new Vector2, final = new Vector2, grosor = 1, funcion = 0, salida = undefined){
        this.inicio = {valor: inicio};
        this.final = {valor: final};
        this.estadoCorriente = [0];
        this.estado = [1];
        this.funcion = funcion;
        this.color = colorCable;
        this.grosor = grosor;
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
        nodos[funcion].push(this);
        interactuable[funcion].push(this);
        this.entradas = [new CirculoUtil(inicio, true, funcion, grosor/2.5, this.inicio, this)];
        this.salidas = [new CirculoUtil(final, false, funcion, grosor/2.5, this.final, this)];
        agregarANodosSeñal(this);
    }
    recalcularBoundingBox(){
        this.boundingBox = rectConLinea(this.inicio.valor, this.final.valor);
    }
    async mover(v, conjuntoMovido){
        desconectarLimpiarMover(this, v, conjuntoMovido);
        this.inicio.valor = this.inicio.valor.menos(v);
        this.final.valor = this.final.valor.menos(v);
        this.recalcularBoundingBox();
        moverPinesYDesconectar(this, v, conjuntoMovido);
    }
    eliminar(){
        this.estaEliminado = true;
        desconectarTodosLosPines(this);
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].eliminar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].eliminar();
        }
        let propioIndice = nodos[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            nodos[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = interactuable[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            interactuable[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = fuentesActivas.indexOf(this);
        if (propioIndice !== -1){
            fuentesActivas.splice(propioIndice, 1);
        }
    }
    dibujar(){
        ctx.beginPath();
        ctx.lineWidth = this.grosor * cam.zoom;
        ctx.strokeStyle = this.color;
        if (this.estado == 1){
            ctx.strokeStyle = colorCableConCorriente;
        }
        let posicionRelativaInicio = posicionACamara(this.inicio.valor);
        let posicionRelativaFinal = posicionACamara(this.final.valor);
        ctx.moveTo(posicionRelativaInicio.x, posicionRelativaInicio.y);
        ctx.lineTo(posicionRelativaFinal.x, posicionRelativaFinal.y);
        ctx.stroke();
        ctx.closePath();
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].dibujar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].dibujar();
        }
    }
    contieneMouse(p){
        let posCamara = posicionACamara(this.inicio.valor);
        let x1 = posCamara.x;
        let y1 = posCamara.y;
        posCamara = posicionACamara(this.final.valor);
        let x2 = posCamara.x;
        let y2 = posCamara.y;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const t = Math.max(0, Math.min(1,
            ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy)
        ));
        const cercaX = x1 + t * dx;
        const cercaY = y1 + t * dy;
        return Math.hypot(p.x - cercaX, p.y - cercaY) <= this.grosor*cam.zoom / 2;
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño);
    }
    async mandarAnimacionCorriente(f){
        return new Promise(resolve => {
            corrientesDibujables[this.funcion].push({
                nodo: crearCorriente(this.inicio.valor, this.funcion, this, f),
                final: this.final.valor,
                movimiento: this.final.valor.menos(this.inicio.valor).producto((1.0/delayElectrico)),
                padre: this,
                fuente: f,
                terminar: resolve
            });
        });
    }
    calcularSeñal(){
        this.estado = [this.estadoCorriente[0] == 1 ? 0 : 1];
        return this.estado;
    }
    async transformarCorriente(f){
        if (this.estado == 1){
            await this.mandarAnimacionCorriente(f);
        }
    }
}

class ConjuntoCirculos{
    constructor(inicio = new Vector2, funcion = 1, cantidad = 1, salida = true){
        this.inicio = {valor: inicio};
        this.tamaño = new Vector2(100, 200);
        this.funcion = funcion;
        this.cantidad = cantidad;
        this.salida = salida;
        this.estadoCorriente = [];
        this.estado = [];
        this.color = colorFuncion;
        this.boundingBox = new RectDetecter(this.inicio.valor, this.tamaño);
        this.agregar = new RectDetecter(this.inicio.valor, new Vector2(20, 20));
        this.quitar = new RectDetecter(this.inicio.valor.mas(this.tamaño.menos(new Vector2(20, this.tamaño.y))), new Vector2(20, 20));
        nodos[funcion].push(this);
        interactuable[funcion].push(this);
        if (this.salida){
            this.salidas = [];
            for(let i = 0; i < cantidad; i++){
                this.salidas.push(new CirculoUtil(inicio.mas(this.tamaño.menos(this.tamaño.producto(0.5))), false, funcion, 10, new Vector2(0,0), this, undefined, false));
                this.tamaño.y += 50;
                this.estadoCorriente.push(0);
                this.estado.push(0);
            }
        }else{
            this.entradas = [];
            for(let i = 0; i < cantidad; i++){
                this.entradas.push(new CirculoUtil(inicio.mas(this.tamaño.menos(this.tamaño.producto(0.5))), true, funcion, 10, new Vector2(0,0), this, undefined, false));
                this.tamaño.y += 50;
                this.estadoCorriente.push(0);
                this.estado.push(0);
            }
        }
        this.recalcular();
    }
    clickeado(p){
        if (this.agregar.contieneMouse(p)){
            this.agregarEntrada();
        }else if(this.quitar.contieneMouse(p)){
            this.quitarEntrada();
        }
    }
    agregarEntrada(){
        if (this.salida){
            this.salidas.push(new CirculoUtil(new Vector2(0,0), false, this.funcion, 10, new Vector2(0,0), this, undefined, false));
        }else{
            this.entradas.push(new CirculoUtil(new Vector2(0,0), true, this.funcion, 10, new Vector2(0,0), this, undefined, false));
        }
        this.cantidad += 1;
        this.tamaño.y += 50;
        for(let i in this.entradas){
            this.entradas[i].mover(new Vector2(0,0), true);
            desconectarConexiones(this.entradas[i]);
        }
        for(let i in this.salidas){
            this.salidas[i].mover(new Vector2(0,0), true);
            desconectarConexiones(this.salidas[i]);
        }
        this.estadoCorriente.push(0);
        this.estado.push(0);
        this.recalcular();
    }
    quitarEntrada(){
        if (this.cantidad < 2){
            return;
        }
        if (this.salida){
            for(let i = 0; i < this.salidas.length; i++){
                this.salidas[i].mover(new Vector2(0,0), true);
                desconectarConexiones(this.salidas[i]);
            }
            const pin = this.salidas.pop();
            if (pin) pin.eliminar();
        }else{
            for(let i = 0; i < this.entradas.length; i++){
                this.entradas[i].mover(new Vector2(0,0), true);
                desconectarConexiones(this.entradas[i]);
            }
            const pin = this.entradas.pop();
            if (pin) pin.eliminar();
        }
        this.estadoCorriente.pop();
        this.estado.pop();
        this.cantidad -= 1;
        this.tamaño.y -= 50;
        this.recalcular();
    }
    recalcular(){
        let porcentaje = this.tamaño.y/(this.cantidad+1);
        let paso = this.inicio.valor.y+porcentaje;
        for (let i in this.entradas){
            this.entradas[i].moverFijo(new Vector2(this.inicio.valor.x + this.tamaño.x/2, paso));
            paso+=porcentaje;
        }
        for (let i in this.salidas){
            this.salidas[i].moverFijo(new Vector2(this.inicio.valor.x + this.tamaño.x/2, paso));
            paso+=porcentaje;
        }
        necesitaDibujar = true;
    }
    recalcularBoundingBox(){
        this.boundingBox = new RectDetecter(this.inicio.valor, this.tamaño);
        this.agregar = new RectDetecter(this.inicio.valor, new Vector2(20, 20));
        this.quitar = new RectDetecter(this.inicio.valor.mas(this.tamaño.menos(new Vector2(20, this.tamaño.y))), new Vector2(20, 20));
    }
    async mover(v, conjuntoMovido){
        this.inicio.valor = this.inicio.valor.menos(v);
        this.recalcularBoundingBox();
        moverPinesYDesconectar(this, v, conjuntoMovido);
    }
    eliminar(){
    }
    contieneMouse(p){
        return this.boundingBox.contieneMouse(p);
    }
    dibujar(){
        ctx.fillStyle = this.color;
        let posicionRelativa = posicionACamara(this.inicio.valor);
        this.boundingBox.inicioReal = posicionACamara(this.boundingBox.inicio);
        this.boundingBox.tamañoReal = this.boundingBox.tamaño.producto(cam.zoom);
        ctx.fillRect(posicionRelativa.x, posicionRelativa.y, this.boundingBox.tamañoReal.x, this.boundingBox.tamañoReal.y);
        this.agregar.inicioReal = posicionACamara(this.agregar.inicio);
        this.agregar.tamañoReal = this.agregar.tamaño.producto(cam.zoom);
        ctx.fillStyle = "#0f0";
        ctx.fillRect(this.agregar.inicioReal.x, this.agregar.inicioReal.y, this.agregar.tamañoReal.x, this.agregar.tamañoReal.y);
        this.quitar.inicioReal = posicionACamara(this.quitar.inicio);
        this.quitar.tamañoReal = this.quitar.tamaño.producto(cam.zoom);
        ctx.fillStyle = "rgb(255, 0, 0)";
        ctx.fillRect(this.quitar.inicioReal.x, this.quitar.inicioReal.y, this.quitar.tamañoReal.x, this.quitar.tamañoReal.y);
        for(let i in this.entradas){
            this.entradas[i].dibujar();
        }
        for(let i in this.salidas){
            this.salidas[i].dibujar();
        }
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño);
    }
    calcularSeñal(){
        this.estado = [...this.estadoCorriente];
        return this.estado;
    }
    async transformarCorriente(){
    }
}

class FuncionUtilizable{
    constructor(inicio = new Vector2, funcion = 0, funcionUsada = 1, salida = undefined, usarprecalculado = false, iniciarlo = true){
        this.inicio = {valor: inicio};
        this.tamaño = new Vector2(150, 100);
        this.funcion = funcion;
        this.funcionUsada = funcionUsada;
        this.color = colorFuncion;
        this.funcionNodos = [];
        this.estadoCorriente = [0];
        this.estado = [0];
        this.entradaFuncion = undefined;
        this.salidaFuncion = undefined;
        this.usarprecalculado = usarprecalculado;
        this.necesitaInicializar = true;
        this.boundingBox = new RectDetecter(this.inicio.valor, this.tamaño);
        if (!usarprecalculado){
            nodos[funcion].push(this);
            interactuable[funcion].push(this);
        }
        funcionesBotones.push(this);
        if (!usarprecalculado){
            this.entradas = [new CirculoUtil(inicio, true, funcion, 6, new Vector2(0,0), this, undefined, false)];
            this.salidas = [new CirculoUtil(inicio, false, funcion, 6, new Vector2(0,0), this, undefined, false)];
        }
        if (iniciarlo){
            this.guardarFuncion();
            if (!usarprecalculado){
                this.posicionEntradas();
            }
        }
    }
    recalcularBoundingBox(){
        this.boundingBox = new RectDetecter(this.inicio.valor, this.tamaño);
    }
    async mover(v, conjuntoMovido){
        if (this.usarprecalculado){
            return;
        }
        desconectarLimpiarMover(this, v, conjuntoMovido);
        this.inicio.valor = this.inicio.valor.menos(v);
        this.recalcularBoundingBox();
        moverPinesYDesconectar(this, v, conjuntoMovido);
    }
    eliminar(){
        this.estaEliminado = true;
        desconectarTodosLosPines(this);
        limpiarFuncionesInternas(this.funcionNodos);
        for(let i in this.entradas){
            this.entradas[i].eliminar();
        }
        for(let i in this.salidas){
            this.salidas[i].eliminar();
        }
        let propioIndice = nodos[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            nodos[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = interactuable[this.funcion].indexOf(this);
        if (propioIndice !== -1){
            interactuable[this.funcion].splice(propioIndice, 1);
        }
        propioIndice = fuentesActivas.indexOf(this);
        if (propioIndice !== -1){
            fuentesActivas.splice(propioIndice, 1);
        }
        propioIndice = funcionesBotones.indexOf(this);
        if (propioIndice !== -1){
            funcionesBotones.splice(propioIndice, 1);
        }
    }
    contieneMouse(p){
        return this.boundingBox.contieneMouse(p);
    }
    dibujar(){
        if (this.usarprecalculado){
            return;
        }
        ctx.fillStyle = this.color;
        let posicionRelativa = posicionACamara(this.inicio.valor);
        this.boundingBox.inicioReal = posicionACamara(this.boundingBox.inicio);
        this.boundingBox.tamañoReal = this.boundingBox.tamaño.producto(cam.zoom);
        ctx.fillRect(posicionRelativa.x, posicionRelativa.y, this.boundingBox.tamañoReal.x, this.boundingBox.tamañoReal.y);
        ctx.fillStyle = "#fff";
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.font = (this.boundingBox.tamaño.x/nombresFunciones[this.funcionUsada-1].length)*cam.zoom+'px sans-serif';
        ctx.fillText(nombresFunciones[this.funcionUsada-1], this.boundingBox.inicioReal.x+this.boundingBox.tamañoReal.x/2, this.boundingBox.inicioReal.y+this.boundingBox.tamañoReal.y/2, this.boundingBox.tamañoReal.y);
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].dibujar();
        }
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].dibujar();
        }
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño);
    }
    posicionEntradas(sincalcular){
        if (!this.entradaFuncion || !this.salidaFuncion){
            return;
        }
        while (this.entradaFuncion.salidas.length > this.entradas.length){
            this.entradas.push(new CirculoUtil(new Vector2(0,0), true, this.funcion, 6, new Vector2(0,0), this, undefined, false));
            this.estadoCorriente.push(0);
        }
        while(this.entradaFuncion.salidas.length < this.entradas.length){
            const pin = this.entradas.pop();
            desconectarConexiones(pin);
            if (pin) pin.eliminar();
            this.estadoCorriente.pop();
        }
        while (this.salidaFuncion.entradas.length > this.salidas.length){
            this.salidas.push(new CirculoUtil(new Vector2(0,0), false, this.funcion, 6, new Vector2(0,0), this, undefined, false));
            this.estado.push(0);
        }
        while (this.salidaFuncion.entradas.length < this.salidas.length){
            const pin = this.salidas.pop();
            desconectarConexiones(pin);
            if (pin) pin.eliminar();
            this.estado.pop();
        }
        this.tamaño = new Vector2(this.tamaño.x, 100);
        this.cantidad = Math.max(this.entradaFuncion.salidas.length, this.salidaFuncion.entradas.length);
        this.tamaño.y += this.cantidad*50;
        for(let i = 0; i < this.entradas.length; i++){
            this.entradas[i].mover(new Vector2(0,0), true, sincalcular);
            if (!sincalcular){
                desconectarConexiones(this.entradas[i]);
            }
        }
        this.tamaño.y = 100 + this.cantidad*50;
        for(let i = 0; i < this.salidas.length; i++){
            this.salidas[i].posicion = this.inicio.valor;
            this.salidas[i].mover(new Vector2(0,0), true, sincalcular);
            if (!sincalcular){
                desconectarConexiones(this.salidas[i]);
            }
        }
        this.recalcularEntradasYSalidas();
        this.recalcularBoundingBox();
    }
    recalcularEntradasYSalidas(){
        let porcentaje = this.tamaño.y/(this.cantidad+1);
        let paso = this.inicio.valor.y+porcentaje;
        for (let i in this.entradas){
            this.entradas[i].moverFijo(new Vector2(this.inicio.valor.x, paso));
            paso+=porcentaje;
        }
        paso = this.inicio.valor.y+porcentaje;
        for (let i in this.salidas){
            this.salidas[i].moverFijo(new Vector2(this.inicio.valor.x + this.tamaño.x, paso));
            paso+=porcentaje;
        }
        necesitaDibujar = true;
    }
    agregarNodo(nodo, sincalcular = false){
        let tipo = "cable";
        let mandarSeñal = false;
        if (nodo instanceof Cable2Entradas && nodo.serAnd){
            tipo = "cableand";
        }else if (nodo instanceof Cable2Entradas){
            tipo = "cable2entradas";
        }else if (nodo instanceof Cable2Salidas){
            tipo = "cable2salidas";
        }else if (nodo instanceof CableNot){
            tipo = "cablenot";
        }else if (nodo instanceof ConjuntoCirculos){
            tipo = "conjuntocirculos";
        }else if (nodo instanceof Fuente){
            tipo = "fuente";
            if (nodo.activo == true){
                mandarSeñal = true;
            }
        }else if (nodo instanceof BotonAccionable){
            tipo = "fuente";
            mandarSeñal = (nodo.estadoCorriente[0] == 1);
        }else if (nodo instanceof Clock){
            tipo = "fuente";
            mandarSeñal = (nodo.estado[0] == 1);
        }else if (nodo instanceof FuncionUtilizable){
            tipo = "funcion";
        }
        let nodoNuevo = new ObjetoCorriente(tipo, this, nodo.funcionUsada);
        nodoNuevo.mandarSeñal = mandarSeñal;
        nodoNuevo.ref = nodo;
        if (!(nodo.estado instanceof Array)){
            nodoNuevo.estado = [nodo.estado];
        }else{
            nodoNuevo.estado = [...nodo.estado];
        }
        nodoNuevo.estadoCorriente = [...nodo.estadoCorriente];
        this.funcionNodos.push(nodoNuevo);
        if ((tipo == "conjuntocirculos" && nodo.salida) || tipo != "conjuntocirculos"){
            for (let c in nodo.salidas){
                nodoNuevo.salidas.push(new CirculoUtil(new Vector2(0,0), false, undefined, 6, new Vector2(0,0), nodoNuevo, undefined, false));
            } 
        }
        if ((tipo == "conjuntocirculos" && !nodo.salida) || tipo != "conjuntocirculos"){
            for (let s in nodo.entradas){
                nodoNuevo.entradas.push(new CirculoUtil(new Vector2(0,0), true, undefined, 6, new Vector2(0,0), nodoNuevo, undefined, false));
            }   
        }
        if(tipo == "conjuntocirculos" && nodo.salida){
            this.entradaFuncion = nodoNuevo;
        }else if(tipo == "conjuntocirculos" && !nodo.salida){
            this.salidaFuncion = nodoNuevo;
        }
        if (sincalcular){
            return nodoNuevo;
        }
        for (let i in nodo.entradas){
            if (nodo.entradas[i].entradaReferencia != undefined){
                let encontrado = false;
                let nuevoNodoEntrada = undefined;
                for (let s in this.funcionNodos){
                    if (this.funcionNodos[s].ref == nodo.entradas[i].entradaReferencia.padre){
                        encontrado = true;
                        nuevoNodoEntrada = this.funcionNodos[s];
                    }
                }
                if (!encontrado){
                    nuevoNodoEntrada = this.agregarNodo(nodo.entradas[i].entradaReferencia.padre);
                }
                nodoNuevo.entradas[i].entradaReferencia = nuevoNodoEntrada.salidas[nodo.entradas[i].entradaReferencia.padre.salidas.indexOf(nodo.entradas[i].entradaReferencia)];
            }
        }
        for (let i in nodo.salidas){
            if (nodo.salidas[i].salidaReferencia != undefined){
                let encontrado = false;
                let nuevoNodoSalida = undefined;
                for (let s in this.funcionNodos){
                    if (this.funcionNodos[s].ref == nodo.salidas[i].salidaReferencia.padre){
                        encontrado = true;
                        nuevoNodoSalida = this.funcionNodos[s];
                    }
                }
                if (!encontrado){
                    nuevoNodoSalida = this.agregarNodo(nodo.salidas[i].salidaReferencia.padre);
                }
                nodoNuevo.salidas[i].salidaReferencia = nuevoNodoSalida.entradas[nodo.salidas[i].salidaReferencia.padre.entradas.indexOf(nodo.salidas[i].salidaReferencia)];
            }
        }
        return nodoNuevo;
    }
    async guardarFuncion(sincalcular = false){
        limpiarFuncionesInternas(this.funcionNodos);
        this.funcionNodos = [];
        for (let n in nodos[this.funcionUsada]){
            let encontrado = false;
            for (let l in this.funcionNodos){
                if (this.funcionNodos[l].ref == nodos[this.funcionUsada][n]){
                    encontrado = true;
                }
            }
            if (!encontrado){
                this.agregarNodo(nodos[this.funcionUsada][n], sincalcular);
            }
        }
        this.necesitaInicializar = true;
        if (!this.usarprecalculado && this.entradaFuncion && this.salidaFuncion){
            if (this.entradaFuncion.salidas.length != this.entradas.length || this.salidaFuncion.entradas.length != this.salidas.length){
                this.posicionEntradas(sincalcular);
            }
        }
    }
    async propagarNodoInmediato(nodo, maxOps){
        const pila = [nodo];
        let ops = 0;
        while (pila.length > 0 && ops < maxOps){
            const actual = pila.pop();
            await actual.calcularSeñal();
            ops++;
            if (!actual.salidas) continue;
            for (let s = 0; s < actual.salidas.length; s++){
                const entrada = actual.salidas[s].salidaReferencia;
                if (entrada && entrada.padre && entrada.padre.entradas){
                    const sig = entrada.padre;
                    const idxE = sig.entradas.indexOf(entrada);
                    const nuevo = Number(actual.estado[s] || 0);
                    if (idxE !== -1 && Number(sig.estadoCorriente[idxE]) !== nuevo){
                        sig.estadoCorriente[idxE] = nuevo;
                        if (pila.indexOf(sig) === -1){
                            pila.push(sig);
                        }
                    }
                }
            }
        }
    }
    async calcularSeñal(){
        if (!this.entradaFuncion || !this.salidaFuncion){
            return this.estado;
        }
        while (this.entradaFuncion.estadoCorriente.length < this.estadoCorriente.length){
            this.entradaFuncion.estadoCorriente.push(0);
        }
        if (this.necesitaInicializar){
            this.necesitaInicializar = false;
            this.entradaFuncion.estadoCorriente = [...this.estadoCorriente];
            const maxInitOps = Math.max(200, this.funcionNodos.length * 16);
            const semillas = [this.entradaFuncion];
            for (let i = 0; i < this.funcionNodos.length; i++){
                const n = this.funcionNodos[i];
                if ((n.tipo === "fuente" && n.mandarSeñal) || n.tipo === "cablenot" || n.tipo === "funcion"){
                    if (semillas.indexOf(n) === -1){
                        semillas.push(n);
                    }
                }
            }
            for (let i = 0; i < semillas.length; i++){
                await this.propagarNodoInmediato(semillas[i], maxInitOps);
            }
            this.entradaFuncion.estadoCorriente = [...this.estadoCorriente];
            await this.propagarNodoInmediato(this.entradaFuncion, maxInitOps);
            this.estado = [...this.salidaFuncion.estadoCorriente];
            return this.estado;
        }
        this.entradaFuncion.estadoCorriente = [...this.estadoCorriente];
        let cola = [this.entradaFuncion];
        let diferido = null;
        let ejecs = 0;
        const maxEject = 120;
        while ((cola.length > 0 || diferido) && ejecs < maxEject){
            const lote = [...cola];
            if (diferido){
                diferido.ticks--;
                if (diferido.ticks <= 0){
                    if (lote.indexOf(diferido.nodo) === -1){
                        lote.push(diferido.nodo);
                    }
                    diferido = null;
                }
            }
            if (ejecs >= 20 && ejecs % 12 === 0 && !diferido && lote.length >= 2){
                let idx = lote.findIndex(n => n.tipo === "cablenot" || n.tipo === "funcion");
                if (idx === -1) idx = lote.length - 1;
                const [omitido] = lote.splice(idx, 1);
                diferido = { nodo: omitido, ticks: 2 + (Math.floor(ejecs / 12) % 3) };
            }
            for (let i = 0; i < lote.length; i++){
                await lote[i].calcularSeñal();
            }
            const siguienteCola = [];
            for (let i = 0; i < lote.length; i++){
                const nodo = lote[i];
                if (!nodo.salidas) continue;
                for (let s = 0; s < nodo.salidas.length; s++){
                    const entrada = nodo.salidas[s].salidaReferencia;
                    if (entrada && entrada.padre && entrada.padre.entradas){
                        const sig = entrada.padre;
                        const idxE = sig.entradas.indexOf(entrada);
                        const nuevo = Number(nodo.estado[s] || 0);
                        if (idxE !== -1 && Number(sig.estadoCorriente[idxE]) !== nuevo){
                            sig.estadoCorriente[idxE] = nuevo;
                            if (siguienteCola.indexOf(sig) === -1){
                                siguienteCola.push(sig);
                            }
                        }
                    }
                }
            }
            cola = siguienteCola;
            ejecs++;
        }
        this.estado = [...this.salidaFuncion.estadoCorriente];
        return this.estado;
    }
    async transformarCorriente(f){
    }
}

class ObjetoCorriente{
    constructor(tipo = "cable", padre = undefined, funcion = 0){
        this.inicio = {valor: new Vector2(0,0)};
        this.tipo = tipo;
        this.estadoCorriente = [0];
        this.estado = [0];
        if (tipo == "cable2entradas" || tipo == "cableand"){
            this.estadoCorriente = [0, 0];
        }else if (tipo == "cable2salidas"){
            this.estado = [0, 0];
        }
        this.padre = padre;
        this.entradas = [];
        this.salidas = [];
        if (tipo == "funcion"){
            this.funcion = funcion;
            this.funcionCalcular = new FuncionUtilizable(new Vector2(0,0), 0, funcion, undefined, true);
        }
    }
    mover(v){
        if (this.tipo == "funcion"){
            this.funcionCalcular.mover(new Vector2(0,0));
        }
        return;
    }
    moverFijo(){
        return;
    }
    dibujar(){
        return;
    }
    async calcularSeñal(){
        if (this.tipo == "cable2entradas"){
            this.estado = [Number((this.estadoCorriente[0] == 1 || this.estadoCorriente[1] == 1))];
        }else if (this.tipo == "cable"){
            this.estado = [...this.estadoCorriente];
        }else if (this.tipo == "cableand"){
            this.estado = [Number((this.estadoCorriente[0] == 1 && this.estadoCorriente[1] == 1))];
        }else if (this.tipo == "cable2salidas"){
            this.estado = [Number(this.estadoCorriente[0]), Number(this.estadoCorriente[0])];
        }else if (this.tipo == "cablenot"){
            this.estado = [this.estadoCorriente[0] == 1 ? 0 : 1];
        }else if (this.tipo == "fuente"){
            this.estado = [this.mandarSeñal ? 1 : 0];
        }else if (this.tipo == "conjuntocirculos"){
            this.estado = [...this.estadoCorriente];
        }else if (this.tipo == "funcion"){
            this.funcionCalcular.estadoCorriente = [...this.estadoCorriente];
            await this.funcionCalcular.calcularSeñal();
            this.estado = [...this.funcionCalcular.estado];
        }
        for (let i in this.estado){
            if (this.estado[i] === false || this.estado[i] === true){
                this.estado[i] = Number(this.estado[i]);
            }
        }
        return this.estado;
    }
    async transformarCorriente(){
    }
}

class Comentario {
    constructor(inicio = new Vector2(), tamaño = new Vector2(200, 90), flecha = undefined, texto = "Comentario", funcion = 0){
        this.inicio = { valor: inicio };
        this.tamaño = tamaño;
        this.flecha = { valor: flecha != undefined ? flecha : inicio.mas(new Vector2(tamaño.x + 60, tamaño.y / 2)) };
        this.texto = texto;
        this.funcion = funcion;
        this.color = "#fff8c5";
        this.colorBorde = "#d4a72c";
        this.recalcularBoundingBox();
        if (comentarios[funcion]){
            comentarios[funcion].push(this);
        }
    }
    recalcularBoundingBox(){
        this.boundingBox = new RectDetecter(this.inicio.valor, this.tamaño);
        this.boundingBoxFlecha = rectConLinea(this.inicio.valor.mas(this.tamaño.producto(0.5)), this.flecha.valor);
    }
    mover(v){
        this.inicio.valor = this.inicio.valor.menos(v);
        this.flecha.valor = this.flecha.valor.menos(v);
        this.recalcularBoundingBox();
    }
    moverFlecha(v){
        this.flecha.valor = this.flecha.valor.menos(v);
        this.recalcularBoundingBox();
    }
    redimensionar(v){
        this.tamaño.x = Math.max(80, this.tamaño.x - v.x);
        this.tamaño.y = Math.max(45, this.tamaño.y - v.y);
        this.recalcularBoundingBox();
    }
    eliminar(){
        this.estaEliminado = true;
        if (comentarios[this.funcion]){
            let idx = comentarios[this.funcion].indexOf(this);
            if (idx !== -1){
                comentarios[this.funcion].splice(idx, 1);
            }
        }
    }
    contienePunta(p){
        const pos = posicionACamara(this.flecha.valor);
        return Math.hypot(p.x - pos.x, p.y - pos.y) <= Math.max(10, 12 * cam.zoom);
    }
    contieneResize(p){
        const esq = posicionACamara(this.inicio.valor.mas(this.tamaño));
        const r = Math.max(10, 14 * cam.zoom);
        return p.x >= esq.x - r && p.x <= esq.x + 4 && p.y >= esq.y - r && p.y <= esq.y + 4;
    }
    contieneMouse(p){
        const pos = posicionACamara(this.inicio.valor);
        const tam = this.tamaño.producto(cam.zoom);
        return p.x >= pos.x && p.x <= pos.x + tam.x && p.y >= pos.y && p.y <= pos.y + tam.y;
    }
    enPantalla(tamaño){
        return this.boundingBox.colisionandoConRect(cam.posicion, tamaño) || this.boundingBoxFlecha.colisionandoConRect(cam.posicion, tamaño);
    }
    dibujar(){
        const pos = posicionACamara(this.inicio.valor);
        const tam = this.tamaño.producto(cam.zoom);
        const centro = new Vector2(pos.x + tam.x / 2, pos.y + tam.y / 2);
        const punta = posicionACamara(this.flecha.valor);
        // Dibujar línea y punta de flecha
        const dx = punta.x - centro.x;
        const dy = punta.y - centro.y;
        const ang = Math.atan2(dy, dx);
        const largoPunta = Math.max(10, 14 * cam.zoom);
        ctx.save();
        ctx.beginPath();
        ctx.lineWidth = Math.max(1.5, 3 * cam.zoom);
        ctx.strokeStyle = "#333";
        ctx.moveTo(centro.x, centro.y);
        ctx.lineTo(punta.x, punta.y);
        ctx.stroke();
        ctx.closePath();
        ctx.beginPath();
        ctx.fillStyle = "#333";
        ctx.moveTo(punta.x, punta.y);
        ctx.lineTo(punta.x - largoPunta * Math.cos(ang - Math.PI / 6), punta.y - largoPunta * Math.sin(ang - Math.PI / 6));
        ctx.lineTo(punta.x - largoPunta * Math.cos(ang + Math.PI / 6), punta.y - largoPunta * Math.sin(ang + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
        // Cuadrado del comentario
        ctx.fillStyle = this.color;
        ctx.fillRect(pos.x, pos.y, tam.x, tam.y);
        ctx.lineWidth = Math.max(1, 2 * cam.zoom);
        ctx.strokeStyle = this.colorBorde;
        ctx.strokeRect(pos.x, pos.y, tam.x, tam.y);
        // Tirador de tamaño en esquina inferior derecha
        const rSize = Math.max(5, 8 * cam.zoom);
        ctx.fillStyle = this.colorBorde;
        ctx.beginPath();
        ctx.moveTo(pos.x + tam.x, pos.y + tam.y);
        ctx.lineTo(pos.x + tam.x - rSize, pos.y + tam.y);
        ctx.lineTo(pos.x + tam.x, pos.y + tam.y - rSize);
        ctx.closePath();
        ctx.fill();
        // Texto dentro del cuadrado con salto de línea automático
        ctx.beginPath();
        ctx.rect(pos.x, pos.y, tam.x, tam.y);
        ctx.clip();
        const fontSize = 15 * cam.zoom;
        if (fontSize >= 3){
            ctx.fillStyle = "#222";
            ctx.font = fontSize + "px sans-serif";
            ctx.textAlign = "left";
            ctx.textBaseline = "top";
            const pad = 10 * cam.zoom;
            const maxW = Math.max(10, tam.x - pad * 2);
            const lineH = fontSize * 1.25;
            let y = pos.y + pad;
            const parrafos = String(this.texto || "").split("\n");
            for (let p = 0; p < parrafos.length; p++){
                const palabras = parrafos[p].split(" ");
                let linea = "";
                for (let w = 0; w < palabras.length; w++){
                    const prueba = linea ? linea + " " + palabras[w] : palabras[w];
                    if (ctx.measureText(prueba).width > maxW && linea){
                        ctx.fillText(linea, pos.x + pad, y);
                        linea = palabras[w];
                        y += lineH;
                    }else{
                        linea = prueba;
                    }
                }
                ctx.fillText(linea, pos.x + pad, y);
                y += lineH;
            }
        }
        ctx.restore();
    }
}

class Camara {
    constructor(posicion = new Vector2, zoom = 1){
        this.posicion = posicion;
        this.zoom = zoom;
        this.conseguirCentro();
    }
    conseguirCentro(){
        this.centro = new Vector2(
            this.posicion.x+window.innerWidth/2,
            this.posicion.y+window.innerHeight/2
        );
    }
}

// Declaraciones generales

let necesitaDibujar = false;
let necesitaSeñalElectrica = false;
let funcionActual = 0;
let fps = 60;
let canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
let cam = new Camara(new Vector2(0, 0), 1);
let zoomIntervalo = new Vector2(0.05, 3);
let zoomPorcentaje = 1/50;
let nodos = [[]];
let comentarios = [[]];
let interactuable = [[]];
let corrientesDibujables = [[]];
let fuentesActivas = [];
let clocksActivos = [];
let funcionesBotones = [];
let abrirFuncionBotones = [];
let nombresFunciones = [];
let nodosSeñalElectrica = [];
let nodosDiferidos = [];
let pasosSinCambioExterno = 0;
let simulandoPaso = false;
let tiempoSimulacion = 0;

function limpiarFuncionesInternas(lista){
    if (!lista) return;
    for (let i = 0; i < lista.length; i++){
        if (lista[i].tipo == "funcion" && lista[i].funcionCalcular){
            if (lista[i].funcionCalcular.funcionNodos){
                limpiarFuncionesInternas(lista[i].funcionCalcular.funcionNodos);
            }
            const indx = funcionesBotones.indexOf(lista[i].funcionCalcular);
            if (indx !== -1){
                funcionesBotones.splice(indx, 1);
            }
        }
    }
}

// Mouse y Selección múltiple
let posicionMouse = new Vector2();
let posicionMouseAnteriorFrame = new Vector2();
let movimientoClick = true;
let mouseRueda = false;
let mouseLClick = false;
let mouseRClick = false;
let bloqueSeleccionado = undefined;
let cargando = false;
let nodosSeleccionados = [];
let cajaSeleccion = undefined;
let shiftInicioMouse = undefined;
let shiftArrastrando = false;
let shiftClickPendiente = false;
let portapapeles = null;
let pegadosConsecutivos = 0;
let ultimaPosPaste = undefined;
let editorComentarioActivo = false;

// Convenciones
let colorMezcla = "#2F2";
let colorBotones = "#e7702b";
let colorBotonesFuente = "#e82c2c";
let colorEntradas = "#e871f8";
let colorSalidas = "#5bdcf3";
let colorCorriente = "rgb(66, 151, 219)";
let colorCable = "#000";
let colorCableAnd = "#d8b92f";
let colorCableConCorriente = "#4297db";
let colorFuncion = "#7e7e7e";
let colorApagado = "#2c2c2c";
let colorPrendido = "#f5e12c";
let gapCuadricula = 150;
let widthCuadricula = 7;
let gapCuadriculaCamara = gapCuadricula*cam.zoom;
let widthCuadriculaCamara = widthCuadricula*cam.zoom;
let delayElectrico = 0.25;
let tamañoElectrico = 5;
let verCorriente = true;
let frecuenciaFlujoNormal = 0.25;
let frecuenciaFlujoSinCargas = 0.01;
let frecuenciaFlujo = frecuenciaFlujoNormal;
let versionMIC = 1;
if (!verCorriente){
    frecuenciaFlujo = frecuenciaFlujoSinCargas;
}
let rectBasura = new RectDetecter(new Vector2(0, canvas.height-50), new Vector2(50, 50));

// Funciones útiles

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function posicionACamara(position) {
    return new Vector2(
        (position.x - cam.posicion.x) * cam.zoom,
        (position.y - cam.posicion.y) * cam.zoom
    );
}

function camaraAGlobal(position){
    return new Vector2(
        (position.x/cam.zoom + cam.posicion.x),
        (position.y/cam.zoom + cam.posicion.y) 
    );
}

function centroPantalla(){
    return new Vector2(
        cam.posicion.x+(canvas.width/2)/cam.zoom,
        cam.posicion.y+(canvas.height/2)/cam.zoom
    );
}

function obtenerRectGlobalObjeto(obj){
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const boxes = [obj.boundingBox, obj.boundingBox2, obj.boundingBox3, obj.boundingBox4, obj.boundingBox5];
    for (let i = 0; i < boxes.length; i++){
        const b = boxes[i];
        if (b){
            minX = Math.min(minX, b.inicio.x);
            minY = Math.min(minY, b.inicio.y);
            maxX = Math.max(maxX, b.inicio.x + b.tamaño.x);
            maxY = Math.max(maxY, b.inicio.y + b.tamaño.y);
        }
    }
    if (!isFinite(minX) && obj.inicio && obj.final){
        minX = Math.min(obj.inicio.valor.x, obj.final.valor.x);
        minY = Math.min(obj.inicio.valor.y, obj.final.valor.y);
        maxX = Math.max(obj.inicio.valor.x, obj.final.valor.x);
        maxY = Math.max(obj.inicio.valor.y, obj.final.valor.y);
    }
    if (!isFinite(minX)) return undefined;
    return new RectDetecter(new Vector2(minX, minY), new Vector2(maxX - minX, maxY - minY));
}

function objetoEnCajaGlobal(obj, rectInicio, rectTamaño){
    const boxes = [obj.boundingBox, obj.boundingBox2, obj.boundingBox3, obj.boundingBox4, obj.boundingBox5];
    let tieneBox = false;
    for (let i = 0; i < boxes.length; i++){
        if (boxes[i]){
            tieneBox = true;
            if (boxes[i].colisionandoConRect(rectInicio, rectTamaño)){
                return true;
            }
        }
    }
    if (!tieneBox){
        const r = obtenerRectGlobalObjeto(obj);
        return r ? r.colisionandoConRect(rectInicio, rectTamaño) : false;
    }
    return false;
}

function seleccionarEnCaja(caja){
    const minX = Math.min(caja.inicio.x, caja.fin.x);
    const minY = Math.min(caja.inicio.y, caja.fin.y);
    const maxX = Math.max(caja.inicio.x, caja.fin.x);
    const maxY = Math.max(caja.inicio.y, caja.fin.y);
    const rectInicio = new Vector2(minX, minY);
    const rectTamaño = new Vector2(maxX - minX, maxY - minY);
    const seleccionados = [];
    for (let i = 0; i < nodos[funcionActual].length; i++){
        const nodo = nodos[funcionActual][i];
        if (objetoEnCajaGlobal(nodo, rectInicio, rectTamaño)){
            seleccionados.push(nodo);
        }
    }
    if (comentarios[funcionActual]){
        for (let i = 0; i < comentarios[funcionActual].length; i++){
            const com = comentarios[funcionActual][i];
            if (objetoEnCajaGlobal(com, rectInicio, rectTamaño)){
                seleccionados.push(com);
            }
        }
    }
    nodosSeleccionados = seleccionados;
}

function desconectarLimpiarMover(nodo, v, conjuntoMovido){
    if (!conjuntoMovido){
        let cambio = false;
        for (let s in nodo.estadoCorriente){
            if (nodo.estadoCorriente[s] != 0){
                nodo.estadoCorriente[s] = 0;
                cambio = true;
            }
        }
        if (cambio){
            agregarANodosSeñal(nodo);
        }
    }
}

function moverPinesYDesconectar(nodo, v, conjuntoMovido){
    for (let i = 0; i < (nodo.entradas ? nodo.entradas.length : 0); i++){
        const pin = nodo.entradas[i];
        pin.mover(v, true);
        if (!conjuntoMovido || !(pin.entradaReferencia && pin.entradaReferencia.padre && conjuntoMovido.has(pin.entradaReferencia.padre))){
            desconectarConexiones(pin);
        }
    }
    for (let i = 0; i < (nodo.salidas ? nodo.salidas.length : 0); i++){
        const pin = nodo.salidas[i];
        pin.mover(v, true);
        if (!conjuntoMovido || !(pin.salidaReferencia && pin.salidaReferencia.padre && conjuntoMovido.has(pin.salidaReferencia.padre))){
            desconectarConexiones(pin);
        }
    }
}

function desconectarTodosLosPines(nodo){
    for (let i = 0; i < (nodo.entradas ? nodo.entradas.length : 0); i++){
        desconectarConexiones(nodo.entradas[i]);
    }
    for (let i = 0; i < (nodo.salidas ? nodo.salidas.length : 0); i++){
        desconectarConexiones(nodo.salidas[i]);
    }
}

function eliminarSeleccionados(){
    if (nodosSeleccionados.length === 0) return;
    const lista = [...nodosSeleccionados];
    nodosSeleccionados = [];
    for (let i = 0; i < lista.length; i++){
        const item = lista[i];
        if (!item || item.estaEliminado || item instanceof ConjuntoCirculos) continue;
        item.eliminar();
    }
    bloqueSeleccionado = undefined;
    necesitaSeñalElectrica = true;
    necesitaDibujar = true;
}

function clonarVector(v){
    return new Vector2(v.x, v.y);
}

function copiarSeleccionados(){
    if (nodosSeleccionados.length === 0) return;
    const copiables = nodosSeleccionados.filter(item =>
        item && !item.estaEliminado && item.funcion === funcionActual && !(item instanceof ConjuntoCirculos)
    );
    if (copiables.length === 0) return;
    const mapaIndices = new Map();
    copiables.forEach((item, idx) => mapaIndices.set(item, idx));
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const items = [];
    for (let i = 0; i < copiables.length; i++){
        const item = copiables[i];
        const rect = obtenerRectGlobalObjeto(item);
        if (rect){
            minX = Math.min(minX, rect.inicio.x);
            minY = Math.min(minY, rect.inicio.y);
            maxX = Math.max(maxX, rect.inicio.x + rect.tamaño.x);
            maxY = Math.max(maxY, rect.inicio.y + rect.tamaño.y);
        }
        if (item instanceof Cable){
            items.push({ tipo: "Cable", inicio: clonarVector(item.inicio.valor), final: clonarVector(item.final.valor), grosor: item.grosor });
        }else if (item instanceof Cable2Salidas){
            items.push({ tipo: "Cable2Salidas", inicio: clonarVector(item.inicio.valor), final: clonarVector(item.final.valor), corte1: clonarVector(item.corte1.valor), corte2: clonarVector(item.corte2.valor), grosor: item.grosor });
        }else if (item instanceof Cable2Entradas){
            items.push({ tipo: "Cable2Entradas", inicio: clonarVector(item.inicio.valor), final: clonarVector(item.final.valor), corte1: clonarVector(item.corte1.valor), corte2: clonarVector(item.corte2.valor), serAnd: Boolean(item.serAnd), grosor: item.grosor });
        }else if (item instanceof CableNot){
            items.push({ tipo: "CableNot", inicio: clonarVector(item.inicio.valor), final: clonarVector(item.final.valor), grosor: item.grosor });
        }else if (item instanceof Lampara){
            items.push({ tipo: "Lampara", inicio: clonarVector(item.inicio.valor), final: clonarVector(item.final.valor), grosor: item.grosor });
        }else if (item instanceof Lampara3Colores){
            items.push({ tipo: "Lampara3Colores", inicio: clonarVector(item.inicio.valor), final: clonarVector(item.final.valor), corte1: clonarVector(item.corte1.valor), corte2: clonarVector(item.corte2.valor), corte3: clonarVector(item.corte3.valor), corte4: clonarVector(item.corte4.valor), corte5: clonarVector(item.corte5.valor), grosor: item.grosor });
        }else if (item instanceof Fuente){
            items.push({ tipo: "Fuente", inicio: clonarVector(item.inicio.valor), final: clonarVector(item.final.valor), grosor: item.grosor, activo: Boolean(item.activo) });
        }else if (item instanceof Clock){
            items.push({ tipo: "Clock", inicio: clonarVector(item.inicio.valor), final: clonarVector(item.final.valor), grosor: item.grosor, activo: Boolean(item.activo), frecuenciaHz: item.frecuenciaHz });
        }else if (item instanceof BotonAccionable){
            items.push({ tipo: "BotonAccionable", inicio: clonarVector(item.inicio.valor), final: clonarVector(item.final.valor), grosor: item.grosor });
        }else if (item instanceof FuncionUtilizable){
            items.push({ tipo: "FuncionUtilizable", inicio: clonarVector(item.inicio.valor), funcionUsada: item.funcionUsada });
        }else if (item instanceof Comentario){
            items.push({ tipo: "Comentario", inicio: clonarVector(item.inicio.valor), tamaño: clonarVector(item.tamaño), flecha: clonarVector(item.flecha.valor), texto: item.texto });
        }
    }
    const conexiones = [];
    for (let i = 0; i < copiables.length; i++){
        const item = copiables[i];
        if (!item.salidas) continue;
        for (let s = 0; s < item.salidas.length; s++){
            const ref = item.salidas[s].salidaReferencia;
            if (ref && ref.padre && mapaIndices.has(ref.padre)){
                const dstIdx = mapaIndices.get(ref.padre);
                const dstEntrada = ref.padre.entradas ? ref.padre.entradas.indexOf(ref) : -1;
                if (dstEntrada !== -1){
                    conexiones.push({ srcIdx: i, srcSalida: s, dstIdx: dstIdx, dstEntrada: dstEntrada });
                }
            }
        }
    }
    const centro = isFinite(minX) ? new Vector2((minX + maxX) / 2, (minY + maxY) / 2) : new Vector2();
    portapapeles = { items, conexiones, centro };
    pegadosConsecutivos = 0;
}

function pegarPortapapeles(){
    if (!portapapeles || portapapeles.items.length === 0) return;
    if (ultimaPosPaste && ultimaPosPaste.distancia(posicionMouse) > 8){
        pegadosConsecutivos = 0;
    }
    const destinoMundo = camaraAGlobal(posicionMouse);
    const offset = destinoMundo.menos(portapapeles.centro).mas(new Vector2(pegadosConsecutivos * 25, pegadosConsecutivos * 25));
    pegadosConsecutivos++;
    ultimaPosPaste = clonarVector(posicionMouse);
    const creados = [];
    let avisoBucle = false;
    for (let i = 0; i < portapapeles.items.length; i++){
        const d = portapapeles.items[i];
        let nuevo = null;
        if (d.tipo === "Cable"){
            nuevo = new Cable(d.inicio.mas(offset), d.final.mas(offset), d.grosor, funcionActual);
        }else if (d.tipo === "Cable2Salidas"){
            nuevo = new Cable2Salidas(d.inicio.mas(offset), d.final.mas(offset), d.grosor, funcionActual, undefined, d.corte1.mas(offset), d.corte2.mas(offset));
        }else if (d.tipo === "Cable2Entradas"){
            nuevo = new Cable2Entradas(d.inicio.mas(offset), d.final.mas(offset), d.grosor, funcionActual, undefined, d.corte1.mas(offset), d.corte2.mas(offset), d.serAnd);
        }else if (d.tipo === "CableNot"){
            nuevo = new CableNot(d.inicio.mas(offset), d.final.mas(offset), d.grosor, funcionActual);
        }else if (d.tipo === "Lampara"){
            nuevo = new Lampara(d.inicio.mas(offset), d.final.mas(offset), d.grosor, funcionActual);
        }else if (d.tipo === "Lampara3Colores"){
            nuevo = new Lampara3Colores(d.inicio.mas(offset), d.final.mas(offset), d.grosor, funcionActual, d.corte1.mas(offset), d.corte2.mas(offset), d.corte3.mas(offset), d.corte4.mas(offset), d.corte5.mas(offset));
        }else if (d.tipo === "Fuente"){
            nuevo = new Fuente(d.inicio.mas(offset), d.final.mas(offset), d.grosor, funcionActual);
            if (d.activo){
                nuevo.activo = true;
                nuevo.estadoCorriente[0] = 1;
                nuevo.estado[0] = 1;
                agregarAFuentesActivas(nuevo);
                agregarANodosSeñal(nuevo);
            }
        }else if (d.tipo === "Clock"){
            nuevo = new Clock(d.inicio.mas(offset), d.final.mas(offset), d.grosor, funcionActual, d.frecuenciaHz);
            nuevo.activo = Boolean(d.activo);
            agregarANodosSeñal(nuevo);
        }else if (d.tipo === "BotonAccionable"){
            nuevo = new BotonAccionable(d.inicio.mas(offset), d.final.mas(offset), d.grosor, funcionActual);
        }else if (d.tipo === "FuncionUtilizable"){
            let bucle = (d.funcionUsada == funcionActual);
            if (!bucle){
                for (let c in funcionesBotones){
                    if (funcionesBotones[c].funcion == d.funcionUsada && funcionesBotones[c].funcionUsada == funcionActual){
                        bucle = true;
                        break;
                    }
                }
            }
            if (bucle){
                avisoBucle = true;
            }else if (d.funcionUsada > 0 && d.funcionUsada < nodos.length){
                nuevo = new FuncionUtilizable(d.inicio.mas(offset), funcionActual, d.funcionUsada);
                agregarANodosSeñal(nuevo);
            }
        }else if (d.tipo === "Comentario"){
            nuevo = new Comentario(d.inicio.mas(offset), clonarVector(d.tamaño), d.flecha.mas(offset), d.texto, funcionActual);
        }
        creados.push(nuevo);
    }
    if (avisoBucle){
        alert("No se pegaron algunas funciones porque crearían un bucle o referencia recursiva.");
    }
    for (let i = 0; i < portapapeles.conexiones.length; i++){
        const c = portapapeles.conexiones[i];
        const src = creados[c.srcIdx];
        const dst = creados[c.dstIdx];
        if (!src || !dst) continue;
        if (src.salidas && dst.entradas && src.salidas[c.srcSalida] && dst.entradas[c.dstEntrada]){
            if (conectarCirculos(dst.entradas[c.dstEntrada], src.salidas[c.srcSalida])){
                agregarANodosSeñal(src);
                agregarANodosSeñal(dst);
            }
        }
    }
    nodosSeleccionados = creados.filter(Boolean);
    necesitaSeñalElectrica = true;
    necesitaDibujar = true;
}

function abrirEditorComentario(comentario){
    if (editorComentarioActivo) return;
    editorComentarioActivo = true;
    const pos = posicionACamara(comentario.inicio.valor);
    const tam = comentario.tamaño.producto(cam.zoom);
    const textarea = document.createElement("textarea");
    textarea.value = comentario.texto;
    textarea.style.position = "fixed";
    textarea.style.left = Math.max(0, pos.x) + "px";
    textarea.style.top = Math.max(0, pos.y) + "px";
    textarea.style.width = Math.max(120, tam.x) + "px";
    textarea.style.height = Math.max(60, tam.y) + "px";
    textarea.style.zIndex = "100";
    textarea.style.padding = "8px";
    textarea.style.boxSizing = "border-box";
    textarea.style.border = "2px solid #d4a72c";
    textarea.style.background = "#fff8c5";
    textarea.style.color = "#222";
    textarea.style.fontFamily = "sans-serif";
    textarea.style.fontSize = Math.max(12, Math.min(24, 15 * cam.zoom)) + "px";
    textarea.style.resize = "none";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    let cerrado = false;
    const cerrar = (guardar) => {
        if (cerrado) return;
        cerrado = true;
        if (guardar){
            comentario.texto = textarea.value;
        }
        if (textarea.parentNode){
            textarea.parentNode.removeChild(textarea);
        }
        editorComentarioActivo = false;
        necesitaDibujar = true;
    };
    textarea.addEventListener("blur", () => cerrar(true));
    textarea.addEventListener("keydown", (e) => {
        if (e.key === "Escape"){
            e.preventDefault();
            cerrar(false);
        }else if (e.key === "Enter" && e.ctrlKey){
            e.preventDefault();
            cerrar(true);
        }
    });
}

function abrirEditorClock(clock){
    if (editorComentarioActivo) return;
    editorComentarioActivo = true;
    const pos = posicionACamara(clock.inicio.valor);
    const box = document.createElement("div");
    box.style.position = "fixed";
    box.style.left = Math.max(8, Math.min(window.innerWidth - 170, pos.x - 75)) + "px";
    box.style.top = Math.max(8, Math.min(window.innerHeight - 90, pos.y - 68)) + "px";
    box.style.zIndex = "100";
    box.style.background = "#1e293b";
    box.style.color = "#fff";
    box.style.border = "2px solid #1890ff";
    box.style.borderRadius = "8px";
    box.style.padding = "6px 8px";
    box.style.display = "flex";
    box.style.alignItems = "center";
    box.style.gap = "6px";
    box.style.fontFamily = "sans-serif";
    box.style.fontSize = "13px";
    box.style.boxShadow = "0 4px 12px rgba(0,0,0,0.3)";
    const label = document.createElement("span");
    label.textContent = "Hz:";
    const input = document.createElement("input");
    input.type = "number";
    input.step = "0.1";
    input.min = "0.05";
    input.max = "50";
    input.value = String(clock.frecuenciaHz);
    input.style.width = "70px";
    input.style.padding = "3px 5px";
    input.style.borderRadius = "4px";
    input.style.border = "1px solid #64748b";
    input.style.background = "#fff";
    input.style.color = "#000";
    box.appendChild(label);
    box.appendChild(input);
    document.body.appendChild(box);
    input.focus();
    input.select();
    let cerrado = false;
    const cerrar = (guardar) => {
        if (cerrado) return;
        cerrado = true;
        if (guardar){
            const val = parseFloat(String(input.value).replace(",", "."));
            if (!isNaN(val) && val > 0){
                clock.frecuenciaHz = Math.min(50, Math.max(0.05, val));
                clock.tiempoAcumulado = 0;
            }
        }
        if (box.parentNode){
            box.parentNode.removeChild(box);
        }
        editorComentarioActivo = false;
        necesitaDibujar = true;
    };
    input.addEventListener("blur", () => cerrar(true));
    input.addEventListener("keydown", (e) => {
        if (e.key === "Escape"){
            e.preventDefault();
            cerrar(false);
        }else if (e.key === "Enter"){
            e.preventDefault();
            cerrar(true);
        }
    });
}

function dibujarBasura(sobreBasura){
    const pad = 8;
    const bx = pad;
    const by = canvas.height - 64;
    const bw = 54;
    const bh = 54;
    const r = 12;
    ctx.save();
    if (sobreBasura){
        ctx.translate(bx + bw / 2, by + bh / 2);
        ctx.scale(1.08, 1.08);
        ctx.translate(-(bx + bw / 2), -(by + bh / 2));
    }
    ctx.beginPath();
    ctx.moveTo(bx + r, by);
    ctx.lineTo(bx + bw - r, by);
    ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
    ctx.lineTo(bx + bw, by + bh - r);
    ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
    ctx.lineTo(bx + r, by + bh);
    ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
    ctx.lineTo(bx, by + r);
    ctx.quadraticCurveTo(bx, by, bx + r, by);
    ctx.closePath();
    ctx.fillStyle = sobreBasura ? "rgba(239, 68, 68, 0.96)" : "rgba(220, 38, 38, 0.85)";
    ctx.shadowColor = "rgba(0,0,0,0.28)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = sobreBasura ? 2.5 : 1.5;
    ctx.strokeStyle = sobreBasura ? "#fff" : "rgba(255,255,255,0.45)";
    ctx.stroke();
    // Icono de bote de basura
    const cx = bx + bw / 2;
    const cy = by + bh / 2;
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2.3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.save();
    if (sobreBasura){
        ctx.translate(cx - 10, cy - 8);
        ctx.rotate(-0.22);
        ctx.translate(-(cx - 10), -(cy - 8));
    }
    // Tapa y asa
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 8);
    ctx.lineTo(cx + 11, cy - 8);
    ctx.moveTo(cx - 4, cy - 8);
    ctx.lineTo(cx - 3, cy - 12);
    ctx.lineTo(cx + 3, cy - 12);
    ctx.lineTo(cx + 4, cy - 8);
    ctx.stroke();
    ctx.restore();
    // Cuerpo del bote
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 4);
    ctx.lineTo(cx - 7, cy + 12);
    ctx.lineTo(cx + 7, cy + 12);
    ctx.lineTo(cx + 9, cy - 4);
    ctx.closePath();
    ctx.stroke();
    // Líneas interiores
    ctx.beginPath();
    ctx.moveTo(cx - 3, cy);
    ctx.lineTo(cx - 2.5, cy + 8);
    ctx.moveTo(cx + 3, cy);
    ctx.lineTo(cx + 2.5, cy + 8);
    ctx.stroke();
    ctx.restore();
}

function dibujarNodos(){
    dibujarCuadricula();
    let vectorTamaño = new Vector2(window.innerWidth,window.innerHeight).producto(1/cam.zoom);
    for (let nodo of nodos[funcionActual]) {
        if (nodo.enPantalla(vectorTamaño)){
            nodo.dibujar(); 
        }
    }
    if (comentarios[funcionActual]){
        for (let com of comentarios[funcionActual]){
            if (com.enPantalla(vectorTamaño)){
                com.dibujar();
            }
        }
    }
    if(verCorriente){
        for (let corriente of corrientesDibujables[funcionActual]){
            if(corriente.nodo != undefined){
                if (corriente.nodo.enPantalla(vectorTamaño)){
                    corriente.nodo.dibujar();
                }
            }
        }
    }
    if (nodosSeleccionados.length > 0){
        ctx.save();
        ctx.strokeStyle = "#1890ff";
        ctx.lineWidth = Math.max(1.5, 2 * cam.zoom);
        ctx.setLineDash([6, 4]);
        for (let i = 0; i < nodosSeleccionados.length; i++){
            const item = nodosSeleccionados[i];
            if (!item || item.estaEliminado || item.funcion !== funcionActual) continue;
            const rect = obtenerRectGlobalObjeto(item);
            if (!rect) continue;
            const p = posicionACamara(rect.inicio);
            const t = rect.tamaño.producto(cam.zoom);
            const pad = 8 * cam.zoom;
            ctx.strokeRect(p.x - pad, p.y - pad, t.x + pad * 2, t.y + pad * 2);
        }
        ctx.restore();
    }
    if (cajaSeleccion != undefined){
        const p1 = posicionACamara(cajaSeleccion.inicio);
        const p2 = posicionACamara(cajaSeleccion.fin);
        const x = Math.min(p1.x, p2.x);
        const y = Math.min(p1.y, p2.y);
        const w = Math.abs(p2.x - p1.x);
        const h = Math.abs(p2.y - p1.y);
        ctx.save();
        ctx.fillStyle = "rgba(24, 144, 255, 0.14)";
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = "#1890ff";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, w, h);
        ctx.restore();
    }
    const sobreBasura = bloqueSeleccionado != undefined && !bloqueSeleccionado.padre && !(bloqueSeleccionado instanceof ConjuntoCirculos) && posicionMouse.y > canvas.height - 70 && posicionMouse.x < 70;
    dibujarBasura(sobreBasura);
}

function limpiarNodos(){
    ctx.clearRect(0, 0, canvas.width, canvas.height); 
}

function actualizarNodos(){
    limpiarNodos();
    dibujarNodos();
}

function dibujarCuadricula(){
    let iniciox = (cam.posicion.x % gapCuadricula) * cam.zoom;
    let inicioy = (cam.posicion.y % gapCuadricula) * cam.zoom;
    ctx.lineWidth = widthCuadriculaCamara;
    ctx.strokeStyle = "#cdcdcd";
    for(let linea = -iniciox; linea < window.innerWidth+widthCuadriculaCamara; linea+=gapCuadriculaCamara){
        ctx.beginPath();
        ctx.moveTo(linea, 0);
        ctx.lineTo(linea, window.innerHeight);
        ctx.stroke();
        ctx.closePath();
    }
    for(let linea = -inicioy; linea < window.innerHeight+widthCuadriculaCamara; linea+=gapCuadriculaCamara){
        ctx.beginPath();
        ctx.moveTo(0, linea);
        ctx.lineTo(window.innerWidth, linea);
        ctx.stroke();
        ctx.closePath();
    }
}

function agregarANodosSeñal(bloque){
    if (bloque != undefined && !bloque.estaEliminado && nodosSeñalElectrica.indexOf(bloque) === -1){
        nodosSeñalElectrica.push(bloque);
    }
    return;
}

function agregarAFuentesActivas(nodo){
    if (fuentesActivas.indexOf(nodo) == -1){
        fuentesActivas.push(nodo);
    }  
}

function eliminarNodoSeñal(bloque){
    let indx = nodosSeñalElectrica.indexOf(bloque);
    if (indx != -1){
        nodosSeñalElectrica.splice(indx, 1);
    }
    return;
}

function buscarObjetoSeleccionableEnMouse(){
    if (comentarios[funcionActual]){
        for (let i = comentarios[funcionActual].length - 1; i >= 0; i--){
            const com = comentarios[funcionActual][i];
            if (com.contieneMouse(posicionMouse)){
                return com;
            }
        }
    }
    for (let i = interactuable[funcionActual].length - 1; i >= 0; i--){
        const nodo = interactuable[funcionActual][i];
        if (!nodo.padre && nodo.contieneMouse(posicionMouse) && (nodo.movible == undefined || nodo.movible == true)){
            return nodo;
        }
    }
    return undefined;
}

async function clickIzquierdo(){
    if (cargando){
        return;
    }
    for (let i = interactuable[funcionActual].length-1; i >= 0; i--){       
        let nodo = interactuable[funcionActual][i];
        if (nodo.contieneMouse(posicionMouse) && (nodo.movible == undefined || nodo.movible == true)){
            if (nodo instanceof ConjuntoCirculos){
                nodo.clickeado(posicionMouse);
            }
            movimientoClick = false;
            bloqueSeleccionado = nodo;
            if (bloqueSeleccionado instanceof Boton){
                if (bloqueSeleccionado.padre instanceof Clock){
                    bloqueSeleccionado.padre.activo = !bloqueSeleccionado.padre.activo;
                    if (!bloqueSeleccionado.padre.activo){
                        bloqueSeleccionado.padre.estadoCorriente[0] = 0;
                        agregarANodosSeñal(bloqueSeleccionado.padre);
                    }
                    pasosSinCambioExterno = 0;
                    necesitaDibujar = true;
                    return;
                }
                if (bloqueSeleccionado.constante){
                    if (!bloqueSeleccionado.padre.activo){
                        bloqueSeleccionado.padre.activo = true;
                        bloqueSeleccionado.padre.estadoCorriente[0] = 1;
                        agregarAFuentesActivas(bloqueSeleccionado.padre);
                    }else{
                        bloqueSeleccionado.padre.activo = false;
                        bloqueSeleccionado.padre.estadoCorriente[0] = 0;
                    }
                }else{
                    bloqueSeleccionado.padre.estadoCorriente[0] = 1;
                    agregarAFuentesActivas(bloqueSeleccionado.padre);
                }
                pasosSinCambioExterno = 0;
                agregarANodosSeñal(bloqueSeleccionado.padre);
                return;
            }
            if (!bloqueSeleccionado.padre){
                if (nodosSeleccionados.indexOf(bloqueSeleccionado) === -1){
                    nodosSeleccionados = [bloqueSeleccionado];
                    necesitaDibujar = true;
                }
            }else{
                nodosSeleccionados = [];
                necesitaDibujar = true;
            }
            return;
        }
    }
    if (comentarios[funcionActual]){
        for (let i = comentarios[funcionActual].length - 1; i >= 0; i--){
            const com = comentarios[funcionActual][i];
            if (com.contienePunta(posicionMouse)){
                movimientoClick = false;
                nodosSeleccionados = [com];
                bloqueSeleccionado = { esPuntaComentario: true, padre: com, mover(v){ this.padre.moverFlecha(v); } };
                necesitaDibujar = true;
                return;
            }
            if (com.contieneResize(posicionMouse)){
                movimientoClick = false;
                nodosSeleccionados = [com];
                bloqueSeleccionado = { esResizeComentario: true, padre: com, mover(v){ this.padre.redimensionar(v); } };
                necesitaDibujar = true;
                return;
            }
            if (com.contieneMouse(posicionMouse)){
                movimientoClick = false;
                bloqueSeleccionado = com;
                if (nodosSeleccionados.indexOf(com) === -1){
                    nodosSeleccionados = [com];
                }
                necesitaDibujar = true;
                return;
            }
        }
    }
    bloqueSeleccionado = undefined;
    if (nodosSeleccionados.length > 0){
        nodosSeleccionados = [];
        necesitaDibujar = true;
    }
}

function vaciarCorriente(bloque){
    let indxEntrada = bloque.salidaReferencia.padre.entradas.indexOf(bloque.salidaReferencia);
    if (indxEntrada !== -1){
        bloque.salidaReferencia.padre.estadoCorriente[indxEntrada] = 0;
    }
}   

function desconectarConexiones(bloque = undefined, indice){  
    if (bloque == undefined){
        bloque = interactuable[funcionActual][indice];
    }
    if (!bloque) return;
    if (bloque.salidaReferencia != undefined){
        const entradaDestino = bloque.salidaReferencia;
        bloque.colorDibujable = bloque.color;
        entradaDestino.colorDibujable = entradaDestino.color;
        vaciarCorriente(bloque);
        entradaDestino.entradaReferencia = undefined;
        bloque.salidaReferencia = undefined;
        if (entradaDestino.padre) agregarANodosSeñal(entradaDestino.padre);
    }
    if (bloque.entradaReferencia != undefined){
        const salidaOrigen = bloque.entradaReferencia;
        bloque.colorDibujable = bloque.color;
        salidaOrigen.colorDibujable = salidaOrigen.color;
        vaciarCorriente(salidaOrigen);
        salidaOrigen.salidaReferencia = undefined;
        bloque.entradaReferencia = undefined;
        if (bloque.padre) agregarANodosSeñal(bloque.padre);
    }
}

function conectarCirculos(entrada, salida){
    if (!entrada || !salida) return false;
    if (salida.salidaReferencia != undefined || entrada.entradaReferencia != undefined){
        return false;
    }
    entrada.colorDibujable = colorMezcla;
    salida.colorDibujable = colorMezcla;
    entrada.entradaReferencia = salida;
    salida.salidaReferencia = entrada;
    return true;
}

function clickIzquierdoSoltado(){
    if (bloqueSeleccionado instanceof Boton){
        if (!bloqueSeleccionado.constante){
            bloqueSeleccionado.padre.estadoCorriente[0] = 0;
            agregarANodosSeñal(bloqueSeleccionado.padre);
        }
        bloqueSeleccionado = undefined;
        return;
    }
    for (let i = interactuable[funcionActual].length-1; i >= 0; i--){       
        let nodo = interactuable[funcionActual][i];
        if (nodo instanceof CirculoUtil && nodo.contieneMouse(posicionMouse) && nodo != bloqueSeleccionado && nodo.entrada == !bloqueSeleccionado.entrada && nodo.padre != bloqueSeleccionado.padre && bloqueSeleccionado.padre != undefined){
            const conectado = !nodo.entrada
                ? conectarCirculos(bloqueSeleccionado, nodo)
                : conectarCirculos(nodo, bloqueSeleccionado);
            if (conectado){
                bloqueSeleccionado.moverFijo(nodo.posicion);
                pasosSinCambioExterno = 0;
                necesitaDibujar = true;
                agregarANodosSeñal(bloqueSeleccionado.padre);
                agregarANodosSeñal(nodo.padre);
                bloqueSeleccionado = undefined;
                return;
            }
        }
    }
    if(posicionMouse.y > canvas.height-70 && posicionMouse.x < 70){
        if(!bloqueSeleccionado.padre){
            if (nodosSeleccionados.length > 1 && nodosSeleccionados.indexOf(bloqueSeleccionado) !== -1){
                eliminarSeleccionados();
            }else{
                if (!(bloqueSeleccionado instanceof ConjuntoCirculos)){
                    bloqueSeleccionado.mover(new Vector2());
                    bloqueSeleccionado.eliminar();
                    nodosSeleccionados = [];
                    necesitaSeñalElectrica = true;
                    necesitaDibujar = true;
                }
            }
        }
    }
    bloqueSeleccionado = undefined;
}

function rectConLinea(inicio, final){
    let newRect = new RectDetecter();
    if (inicio.x > final.x){
        newRect.inicio.x = final.x;
        newRect.tamaño.x = inicio.x-final.x;
    }else{
        newRect.inicio.x = inicio.x;
        newRect.tamaño.x = final.x-inicio.x;
    }
    if (inicio.y > final.y){
        newRect.inicio.y = final.y;
        newRect.tamaño.y = inicio.y-final.y;
    }else{
        newRect.inicio.y = inicio.y;
        newRect.tamaño.y = final.y-inicio.y;
    }
    return newRect;
}

function crearCorriente(posicion, funcion, padre, fuente){
    if (!verCorriente){
        return undefined;
    }
    return new Corriente(posicion, funcion, padre, fuente);
}

let señales = 0;
let ejecsmax = Infinity;

async function pasoSeñalElectrica(){
    if (nodosSeñalElectrica.length === 0 && nodosDiferidos.length === 0) return;
    pasosSinCambioExterno++;
    const lote = nodosSeñalElectrica.splice(0, nodosSeñalElectrica.length);
    for (let i = nodosDiferidos.length - 1; i >= 0; i--){
        nodosDiferidos[i].ticks--;
        if (nodosDiferidos[i].ticks <= 0){
            const d = nodosDiferidos.splice(i, 1)[0].nodo;
            if (d && !d.estaEliminado && lote.indexOf(d) === -1){
                lote.push(d);
            }
        }
    }
    if (lote.length === 0) return;
    if (pasosSinCambioExterno >= 12 && pasosSinCambioExterno % 12 === 0 && lote.length >= 2){
        let idx = lote.findIndex(n => n instanceof CableNot || n instanceof FuncionUtilizable);
        if (idx === -1) idx = lote.length - 1;
        const [omitido] = lote.splice(idx, 1);
        nodosDiferidos.push({ nodo: omitido, ticks: 2 + (Math.floor(pasosSinCambioExterno / 12) % 4) });
    }
    for (let i = 0; i < lote.length; i++){
        const nodo = lote[i];
        if (!nodo || nodo.estaEliminado) continue;
        await nodo.calcularSeñal();
    }
    for (let i = 0; i < lote.length; i++){
        const nodo = lote[i];
        if (!nodo || nodo.estaEliminado || !nodo.salidas) continue;
        for (let indxSalida = 0; indxSalida < nodo.salidas.length; indxSalida++){
            const entradaEncontrada = nodo.salidas[indxSalida].salidaReferencia;
            if (entradaEncontrada && entradaEncontrada.padre && !entradaEncontrada.padre.estaEliminado && entradaEncontrada.padre.entradas){
                const siguiente = entradaEncontrada.padre;
                const indxEntrada = siguiente.entradas.indexOf(entradaEncontrada);
                if (indxEntrada === -1) continue;
                const nuevoEstado = Number(nodo.estado[indxSalida] || 0);
                if (Number(siguiente.estadoCorriente[indxEntrada]) !== nuevoEstado){
                    siguiente.estadoCorriente[indxEntrada] = nuevoEstado;
                    agregarANodosSeñal(siguiente);
                }
            }
        }
    }
    necesitaDibujar = true;
}

async function señalElectrica(nodoInicio){
    if (!nodoInicio || nodoInicio.estaEliminado){
        return;
    }
    agregarANodosSeñal(nodoInicio);
}

function spawnMedio(s){
    if(s == "cableComun"){
        new Cable(centroPantalla().mas(new Vector2(-100,0)),centroPantalla().mas(new Vector2(100,0)), 10, funcionActual);
    }else if(s == "cable2Entradas"){
        new Cable2Entradas(centroPantalla().mas(new Vector2(-100,0)),centroPantalla().mas(new Vector2(100,0)), 10, funcionActual, undefined, centroPantalla().mas(new Vector2(100,50)),centroPantalla().mas(new Vector2(100,-50)), false);
    }else if(s == "cable2Salidas"){
        new Cable2Salidas(centroPantalla().mas(new Vector2(-100,0)),centroPantalla().mas(new Vector2(100,0)), 10, funcionActual, undefined, centroPantalla().mas(new Vector2(100,50)),centroPantalla().mas(new Vector2(100,-50)));
    }else if(s == "boton"){
        new BotonAccionable(centroPantalla().mas(new Vector2(-100,0)),centroPantalla().mas(new Vector2(100,0)), 10, funcionActual);
    }else if(s == "fuente"){
        new Fuente(centroPantalla().mas(new Vector2(-100,0)),centroPantalla().mas(new Vector2(100,0)), 10, funcionActual);
    }else if(s == "clock"){
        new Clock(centroPantalla().mas(new Vector2(-100,0)),centroPantalla().mas(new Vector2(100,0)), 10, funcionActual, 1);
    }else if(s == "cableNot"){
        new CableNot(centroPantalla().mas(new Vector2(-100,0)),centroPantalla().mas(new Vector2(100,0)), 10, funcionActual);
    }else if(s == "cableAnd"){
        new Cable2Entradas(centroPantalla().mas(new Vector2(-100,0)),centroPantalla().mas(new Vector2(100,0)), 10, funcionActual, undefined, centroPantalla().mas(new Vector2(100,50)),centroPantalla().mas(new Vector2(100,-50)), true);
    }else if(s == "lampara"){
        new Lampara(centroPantalla().mas(new Vector2(-100,0)),centroPantalla().mas(new Vector2(100,0)), 10, funcionActual);
    }else if(s == "lampara3Colores"){
        new Lampara3Colores(centroPantalla().mas(new Vector2(0,0)),centroPantalla().mas(new Vector2(0,40)), 10, funcionActual);
    }else if(s == "comentario"){
        new Comentario(centroPantalla().menos(new Vector2(100,45)), new Vector2(200,90), centroPantalla().mas(new Vector2(160,0)), "Comentario", funcionActual);
    }
    necesitaDibujar = true;
}

async function actualizarFunciones(guardando = true, señal = true){
    const lista = [...funcionesBotones];
    for (let i = 0; i < lista.length; i++){
        let nodo = lista[i];
        if (nodo instanceof FuncionUtilizable && !nodo.estaEliminado && guardando){
            await nodo.guardarFuncion(!señal);
        }
    }
    necesitaDibujar = true;
}

async function actualizarEspecifica(n, visitadas = new Set()){
    if (visitadas.has(n)) return;
    visitadas.add(n);
    const lista = [...funcionesBotones];
    const padres = new Set();
    for (let i = 0; i < lista.length; i++){
        let nodo = lista[i];
        if (nodo instanceof FuncionUtilizable && !nodo.estaEliminado && nodo.funcionUsada == n){
            await nodo.guardarFuncion(false);
            agregarANodosSeñal(nodo);
            if (!nodo.usarprecalculado && nodo.funcion > 0){
                padres.add(nodo.funcion);
            }
        }   
    }
    for (const p of padres){
        await actualizarEspecifica(p, visitadas);
    }
    necesitaDibujar = true;
}

function agregarFlagEliminar(){
    for (let i = 0; i < nodos.length; i++){
        for (let n = 0; n < nodos[i].length; n++){
            nodos[i][n].estaEliminado = true;
        }
    }
    for (let i = 0; i < comentarios.length; i++){
        for (let c = 0; c < comentarios[i].length; c++){
            comentarios[i][c].estaEliminado = true;
        }
    }
}

async function eliminarFuncion(id){
    for(let i = 0; i < nodos.length; i++){
        for (let n = 0; n < nodos[i].length; n++){
            if (nodos[i][n].funcionUsada == id){
                let nodo = nodos[i][n];
                nodo.mover(new Vector2(0,0));
                nodos[i].splice(n, 1);
                nodo.eliminar();
                n--;
            }else{
                if (nodos[i][n].funcion > id){
                    nodos[i][n].funcion--;
                    for (let e of (nodos[i][n].entradas || [])){
                        e.funcion = nodos[i][n].funcion;
                    }
                    for (let s of (nodos[i][n].salidas || [])){
                        s.funcion = nodos[i][n].funcion;
                    }
                }
            }
        }
    }
    for (let i = 0; i < fuentesActivas.length; i++){
        if (fuentesActivas[i].estaEliminado || fuentesActivas[i].funcion == id){
            if (!fuentesActivas[i].estaEliminado){
                fuentesActivas[i].mover(new Vector2(0,0));
                fuentesActivas[i].eliminar();
            }else{
                fuentesActivas.splice(i, 1);
            }
            i--;
        }
    }
    for (let i = 0; i < clocksActivos.length; i++){
        if (clocksActivos[i].estaEliminado || clocksActivos[i].funcion == id){
            if (!clocksActivos[i].estaEliminado){
                clocksActivos[i].mover(new Vector2(0,0));
                clocksActivos[i].eliminar();
            }else{
                clocksActivos.splice(i, 1);
            }
            i--;
        }
    }
    nodosDiferidos = [];
    for (let i = 0; i < funcionesBotones.length; i++){
        if (funcionesBotones[i].funcionCalcular == undefined){
            if (funcionesBotones[i].funcionUsada == id){
                funcionesBotones[i].mover(new Vector2(0,0));
                funcionesBotones[i].eliminar();
                i--;
            }else if(funcionesBotones[i].funcionUsada > id){
                funcionesBotones[i].funcionUsada-=1;
            }
        }
    }
    for (let i = 0; i < abrirFuncionBotones.length; i++){
        if(abrirFuncionBotones[i].val == id){
            abrirFuncionBotones[i].parentNode.removeChild(abrirFuncionBotones[i]);
            abrirFuncionBotones.splice(i, 1);
            i--;
        }else if(abrirFuncionBotones[i].val > id){
            abrirFuncionBotones[i].val--;
        }
    }
    interactuable.splice(id, 1);
    nodos.splice(id, 1);
    comentarios.splice(id, 1);
    for (let i = 0; i < comentarios.length; i++){
        for (let c = 0; c < comentarios[i].length; c++){
            if (comentarios[i][c].funcion > id){
                comentarios[i][c].funcion--;
            }
        }
    }
    nodosSeleccionados = [];
    corrientesDibujables.splice(id, 1);
    nombresFunciones.splice(id-1, 1);
    if (funcionActual >= id){
        funcionActual--;
    }
    await actualizarFunciones();
    for(let i = 0; i < nodos.length; i++){
        for (let n = 0; n < nodos[i].length; n++){
            for (let s in nodos[i][n].estadoCorriente){
                nodos[i][n].estadoCorriente[s] = 0;
                if (nodos[i][n].activo){
                    nodos[i][n].activo = false;
                }
            }
        }
    }
    necesitaSeñalElectrica = true;
}

function tomarValorTiempoCorrespondiente(){
    const valorDecimal = parseFloat(textCargas.value.replace(',', '.'));
    if (!isNaN(valorDecimal) && valorDecimal !== 0) {
        console.log("El nuevo valor es:", valorDecimal);
        frecuenciaFlujo = valorDecimal;
    }else{
        if (verCorriente){
            frecuenciaFlujo = frecuenciaFlujoNormal;
        }else{
            frecuenciaFlujo = frecuenciaFlujoSinCargas; 
        }
    }
}

// Funciones de carga y guardado

class ProyectoBinario{
    constructor(){
        this.data = [];
    }
    string(str) {
        const encoder = new TextEncoder();
        const bytes = encoder.encode(str);
        this.int32(bytes.length);
        for (let i = 0; i < bytes.length; i++) {
            this.int8(bytes[i]);
        }
    }
    int8(value){
        this.data.push(value);
    }
    int16(value){
        this.data.push(value & 0xFF);
        this.data.push((value >> 8) & 0xFF);
    }
    int32(value){
        this.data.push(value & 0xFF);
        this.data.push((value >> 8) & 0xFF);
        this.data.push((value >> 16) & 0xFF);
        this.data.push((value >> 24) & 0xFF);
    }
    float32(value){
        const view = new DataView(new ArrayBuffer(4));
        view.setFloat32(0, value, true);
        for (let i = 0; i < 4; i++){
            this.data.push(view.getUint8(i));
        }
    }
    buffer(){
        return new Uint8Array(this.data);
    }
    tipoDeNodo(nodo, id){
        if (nodo instanceof Cable){
            this.int8(0x01);
            this.cable(nodo, id);
        }else if(nodo instanceof Cable2Salidas){
            this.int8(0x02);
            this.cable(nodo, id);
        }else if(nodo instanceof Fuente){
            this.int8(0x03);
            this.fuente(nodo, id);
        }else if(nodo instanceof BotonAccionable){
            this.int8(0x04);
            this.fuente(nodo, id);
        }else if(nodo instanceof Cable2Entradas){
            this.int8(0x05);
            this.cable(nodo, id);
        }else if(nodo instanceof Lampara){
            this.int8(0x06);
            this.cable(nodo, id);
        }else if(nodo instanceof FuncionUtilizable){
            this.int8(0x07);
            this.funcionutilizable(nodo, id);
        }else if(nodo instanceof ConjuntoCirculos){
            this.int8(0x08);
            this.conjuntocirculos(nodo, id);
        }else if(nodo instanceof CableNot){
            this.int8(0x09);
            this.cable(nodo, id);
        }else if(nodo instanceof Lampara3Colores){
            this.int8(0x0a);
            this.cable(nodo, id);
        }else if(nodo instanceof Clock){
            this.int8(0x0b);
            this.clock(nodo, id);
        }
    }
    encontrarID(nodo, f){
        for (let n = 0; n < nodos[f].length; n++){
            if (nodos[f][n] == nodo){
                return n+1;
            }
        }
        return false;
    }
    cable(nodo, id){  
        // VECTORES
        this.float32(nodo.inicio.valor.x);
        this.float32(nodo.inicio.valor.y);
        this.float32(nodo.final.valor.x);
        this.float32(nodo.final.valor.y);
        // EXTRA POSICIONES SI LAS TIENE
        if (nodo instanceof Cable2Salidas || nodo instanceof Cable2Entradas){
            this.float32(nodo.corte1.valor.x);
            this.float32(nodo.corte1.valor.y);
            this.float32(nodo.corte2.valor.x);
            this.float32(nodo.corte2.valor.y);
        }else if (nodo instanceof Lampara3Colores){
            this.float32(nodo.corte3.valor.x);
            this.float32(nodo.corte3.valor.y);
            this.float32(nodo.corte4.valor.x);
            this.float32(nodo.corte4.valor.y);
            this.float32(nodo.corte5.valor.x);
            this.float32(nodo.corte5.valor.y);
        }
        // SI ES AND
        if (nodo instanceof Cable2Entradas){
            this.int8(Number(Boolean(nodo.serAnd)));
        }
        // ESTADO
        if (Array.isArray(nodo.estado)){
            for (let i = 0; i < nodo.estado.length; i++){
                this.int8(Number(nodo.estado[i]));
            }
        }
        // ESTADOCORRIENTE
        for (let i = 0; i < nodo.estadoCorriente.length; i++){
            this.int8(Number(nodo.estadoCorriente[i]));
        }
        // REFERENCIA SALIDA
        for (let s in nodo.salidas){
            let referenciaSalida = nodo.salidas[s].salidaReferencia;
            id = 0;
            let id2 = 0;
            if (referenciaSalida){
                id = this.encontrarID(referenciaSalida.padre, nodo.funcion);
                if (id == false){
                    id = 0;
                    console.error("NO ID SALIDA ENCONTRADA PARA ", referenciaSalida);
                }else{
                    id2 = referenciaSalida.padre.entradas.indexOf(referenciaSalida);
                    if(id2 == -1){
                        id = 0;
                        id2 = 0;
                        console.error("NO ID2 ENTRADA ENCONTRADA PARA ", referenciaSalida);
                    }
                }
            }
            this.int32(id);
            this.int16(id2);
        }
        // REFERENCIA ENTRADA
        for (let e in nodo.entradas){
            let referenciaEntrada = nodo.entradas[e].entradaReferencia;
            id = 0;
            let id2 = 0;
            if (referenciaEntrada){
                id = this.encontrarID(referenciaEntrada.padre, nodo.funcion);
                if (id == false){
                    id = 0;
                    console.error("NO ID ENTRADA ENCONTRADA");
                }else{
                    id2 = referenciaEntrada.padre.salidas.indexOf(referenciaEntrada);
                    if(id2 == -1){
                        id = 0;
                        id2 = 0;
                        console.error("NO ID2 ENTRADA ENCONTRADA PARA ", referenciaEntrada);
                    }
                }
            }
            this.int32(id);
            this.int16(id2);
        }
    }
    conjuntocirculos(nodo, id){
        // VECTORES
        this.float32(nodo.inicio.valor.x);
        this.float32(nodo.inicio.valor.y);
        // SI ES SALIDA
        this.int8(Number(nodo.salida));
        // CANTIDAD DE ENTRADAS/SALIDAS
        this.int16(nodo.cantidad);
        // ESTADO
        for (let i = 0; i < nodo.estado.length; i++){
            this.int8(Number(nodo.estado[i]));
        }
        // ESTADOCORRIENTE
        for (let i = 0; i < nodo.estadoCorriente.length; i++){
            this.int8(Number(nodo.estadoCorriente[i]));
        }
        // REFERENCIA SALIDA
        if (nodo.salida){
            for (let s in nodo.salidas){
                let referenciaSalida = nodo.salidas[s].salidaReferencia;
                id = 0;
                let id2 = 0;
                if (referenciaSalida){
                    id = this.encontrarID(referenciaSalida.padre, nodo.funcion);
                    if (id == false){
                        id = 0;
                        console.error("NO ID SALIDA ENCONTRADA PARA ", referenciaSalida);
                    }else{
                        id2 = referenciaSalida.padre.entradas.indexOf(referenciaSalida);
                        if(id2 == -1){
                            id = 0;
                            id2 = 0;
                            console.error("NO ID2 ENTRADA ENCONTRADA PARA ", referenciaSalida);
                        }
                    }
                }
                this.int32(id);
                this.int16(id2);
            }
        }else{ // REFERENCIA ENTRADA
            for (let e in nodo.entradas){
                let referenciaEntrada = nodo.entradas[e].entradaReferencia;
                id = 0;
                let id2 = 0;
                if (referenciaEntrada){
                    id = this.encontrarID(referenciaEntrada.padre, nodo.funcion);
                    if (id == false){
                        id = 0;
                        console.error("NO ID ENTRADA ENCONTRADA");
                    }else{
                        id2 = referenciaEntrada.padre.salidas.indexOf(referenciaEntrada);
                        if(id2 == -1){
                            id = 0;
                            id2 = 0;
                            console.error("NO ID2 ENTRADA ENCONTRADA PARA ", referenciaEntrada);
                        }
                    }
                }
                this.int32(id);
                this.int16(id2);
            }
        }
    }
    funcionutilizable(nodo, id){
        // VECTORES
        this.float32(nodo.inicio.valor.x);
        this.float32(nodo.inicio.valor.y);
        // FUNCION USADA
        this.int32(nodo.funcionUsada);
        // ESTADO
        this.int16(nodo.estado.length);
        for (let i = 0; i < nodo.estado.length; i++){
            this.int8(Number(nodo.estado[i]));
        }
        // ESTADOCORRIENTE
        this.int16(nodo.estadoCorriente.length);
        for (let i = 0; i < nodo.estadoCorriente.length; i++){
            this.int8(Number(nodo.estadoCorriente[i]));
        }
        // REFERENCIA SALIDA
        this.int16(nodo.salidas.length);
        for (let s in nodo.salidas){
            let referenciaSalida = nodo.salidas[s].salidaReferencia;
            id = 0;
            let id2 = 0;
            if (referenciaSalida){
                id = this.encontrarID(referenciaSalida.padre, nodo.funcion);
                if (id == false){
                    id = 0;
                    console.error("NO ID SALIDA ENCONTRADA PARA ", referenciaSalida);
                }else{
                    id2 = referenciaSalida.padre.entradas.indexOf(referenciaSalida);
                    if(id2 == -1){
                        id = 0;
                        id2 = 0;
                        console.error("NO ID2 ENTRADA ENCONTRADA PARA ", referenciaSalida);
                    }
                }
            }
            this.int32(id);
            this.int16(id2);
        }
        // REFERENCIA ENTRADA
        this.int16(nodo.entradas.length);
        for (let e in nodo.entradas){
            let referenciaEntrada = nodo.entradas[e].entradaReferencia;
            id = 0;
            let id2 = 0;
            if (referenciaEntrada){
                id = this.encontrarID(referenciaEntrada.padre, nodo.funcion);
                if (id == false){
                    id = 0;
                    console.error("NO ID ENTRADA ENCONTRADA");
                }else{
                    id2 = referenciaEntrada.padre.salidas.indexOf(referenciaEntrada);
                    if(id2 == -1){
                        id = 0;
                        id2 = 0;
                        console.error("NO ID2 ENTRADA ENCONTRADA PARA ", referenciaEntrada);
                    }
                }
            }
            this.int32(id);
            this.int16(id2);
        }
    }
    fuente(nodo, id){   
        // VECTORES
        this.float32(nodo.inicio.valor.x);
        this.float32(nodo.inicio.valor.y);
        this.float32(nodo.final.valor.x);
        this.float32(nodo.final.valor.y);
        // ACTIVO
        this.int8(Number(Boolean(nodo.activo)));
        // REFERENCIA SALIDA
        let referenciaSalida = nodo.salidas[0].salidaReferencia;
        id = 0;
        let id2 = 0;
        if (referenciaSalida){
            id = this.encontrarID(referenciaSalida.padre, nodo.funcion);
            if (id == false){
                id = 0;
                console.error("NO ID SALIDA ENCONTRADA PARA ", referenciaSalida);
            }else{
                id2 = referenciaSalida.padre.entradas.indexOf(referenciaSalida);
                if(id2 == -1){
                    id = 0;
                    id2 = 0;
                    console.error("NO ID2 ENTRADA ENCONTRADA PARA ", referenciaSalida);
                }
            }
        }
        this.int32(id);
        this.int16(id2);
    }
    clock(nodo, id){
        this.float32(nodo.inicio.valor.x);
        this.float32(nodo.inicio.valor.y);
        this.float32(nodo.final.valor.x);
        this.float32(nodo.final.valor.y);
        this.int8(Number(Boolean(nodo.activo)));
        this.int8(Number(nodo.estado[0] == 1));
        this.float32(Number(nodo.frecuenciaHz || 1));
        let referenciaSalida = nodo.salidas[0].salidaReferencia;
        id = 0;
        let id2 = 0;
        if (referenciaSalida){
            id = this.encontrarID(referenciaSalida.padre, nodo.funcion);
            if (id == false){
                id = 0;
            }else{
                id2 = referenciaSalida.padre.entradas.indexOf(referenciaSalida);
                if(id2 == -1){
                    id = 0;
                    id2 = 0;
                }
            }
        }
        this.int32(id);
        this.int16(id2);
    }
}

class CargarBinario{
    constructor(buffer){
        this.view = new DataView(buffer);
        this.offset = 0;
    }
    string() {
        const longitud = this.int32();
        const bytes = new Uint8Array(
            this.view.buffer,
            this.view.byteOffset + this.offset,
            longitud
        );
        this.offset += longitud;
        const decoder = new TextDecoder();
        return decoder.decode(bytes);
    }
    int8(){
        const value = this.view.getUint8(this.offset);
        this.offset += 1;
        return value;
    }
    int16(){
        const value = this.view.getUint16(this.offset, true);
        this.offset += 2;
        return value;
    }
    int32(){
        const value = this.view.getUint32(this.offset, true);
        this.offset += 4;
        return value;
    }
    float32(){
        const value = this.view.getFloat32(this.offset, true);
        this.offset += 4;
        return value;
    }
    header(){
        let arrayHeader = [];
        for(let i = 0; i < 16; i++){
            const value = this.view.getInt8(this.offset);
            arrayHeader.push(value);
            this.offset+=1;
        }
        return arrayHeader;
    }
    crearObjeto(f){
        const tipoDeObjeto = this.int8();
        if (tipoDeObjeto == 0x01){
            this.cable(tipoDeObjeto, f);
        }else if(tipoDeObjeto == 0x02){
            this.cable(tipoDeObjeto, f);
        }else if(tipoDeObjeto == 0x03){
            this.fuente(tipoDeObjeto, f);
        }else if(tipoDeObjeto == 0x04){
            this.fuente(tipoDeObjeto, f);
        }else if(tipoDeObjeto == 0x05){
            this.cable(tipoDeObjeto, f);
        }else if(tipoDeObjeto == 0x06){
            this.cable(tipoDeObjeto, f);
        }else if(tipoDeObjeto == 0x07){
            this.funcionutilizable(tipoDeObjeto, f);
        }else if(tipoDeObjeto == 0x08){
            this.conjuntocirculos(tipoDeObjeto, f);
        }else if(tipoDeObjeto == 0x09){
            this.cable(tipoDeObjeto, f);
        }else if(tipoDeObjeto == 0x0a){
            this.cable(tipoDeObjeto, f);
        }else if(tipoDeObjeto == 0x0b){
            this.clock(f);
        }
    }
    cable(tipoDeObjeto, f){
        let vectorInicio = new Vector2(this.float32(), this.float32());
        let vectorFinal = new Vector2(this.float32(), this.float32());
        let objetoEntregado = undefined;
        if (tipoDeObjeto == 0x01){
            objetoEntregado = new Cable(vectorInicio, vectorFinal, 10, f);
        }else if (tipoDeObjeto == 0x02){
            let vectorCorte1 = new Vector2(this.float32(), this.float32());
            let vectorCorte2 = new Vector2(this.float32(), this.float32());
            objetoEntregado = new Cable2Salidas(vectorInicio, vectorFinal, 10, f, undefined, vectorCorte1, vectorCorte2);
        }else if (tipoDeObjeto == 0x05){
            let vectorCorte1 = new Vector2(this.float32(), this.float32());
            let vectorCorte2 = new Vector2(this.float32(), this.float32());
            const esAnd = this.int8();
            let esAndBool = esAnd == 1 ? true : false;
            objetoEntregado = new Cable2Entradas(vectorInicio, vectorFinal, 10, f, undefined, vectorCorte1, vectorCorte2, esAndBool);
        }else if (tipoDeObjeto == 0x09){
            objetoEntregado = new CableNot(vectorInicio, vectorFinal, 10, f, undefined);
        }else if (tipoDeObjeto == 0x06){
            objetoEntregado = new Lampara(vectorInicio, vectorFinal, 10, f, undefined);
        }else if(tipoDeObjeto == 0x0a){
            let vectorCorte3 = new Vector2(this.float32(), this.float32());
            let vectorCorte4 = new Vector2(this.float32(), this.float32());
            let vectorCorte5 = new Vector2(this.float32(), this.float32());
            objetoEntregado = new Lampara3Colores(vectorInicio, vectorFinal, 10, f, undefined, undefined, vectorCorte3, vectorCorte4, vectorCorte5);
        }
        if (Array.isArray(objetoEntregado.estado)){
            for (let i = 0; i < objetoEntregado.estado.length; i++){
                const estado = this.int8();
                objetoEntregado.estado[i] = estado;
            }
        }
        for (let i = 0; i < objetoEntregado.estadoCorriente.length; i++){
            const estadoCorriente = this.int8();
            objetoEntregado.estadoCorriente[i] = estadoCorriente;
        }
        if (objetoEntregado instanceof Lampara3Colores){
            objetoEntregado.calcularSeñal();
        }
        for (let i = 0; i < objetoEntregado.salidas.length; i++){
            const salidaID = this.int32();
            const circuloID = this.int16();
            objetoEntregado.salidas[i].salidaReferencia = [salidaID, circuloID];
        }
        for (let i = 0; i < objetoEntregado.entradas.length; i++){
            const entradaID = this.int32();
            const circuloID = this.int16();
            objetoEntregado.entradas[i].entradaReferencia = [entradaID, circuloID];
        }
    }
    conjuntocirculos(tipoDeObjeto, f){
        let vectorInicio = new Vector2(this.float32(), this.float32());
        const esSalida = this.int8();
        let esSalidaBool = esSalida == 1 ? true : false;
        const cantidad = this.int16();
        let objetoEntregado = new ConjuntoCirculos(vectorInicio, f, cantidad, esSalidaBool);
        objetoEntregado.recalcular();
        for (let i = 0; i < cantidad; i++){
            const estado = this.int8();
            objetoEntregado.estado[i] = estado;
        }
        for (let i = 0; i < cantidad; i++){
            const estadoCorriente = this.int8();
            objetoEntregado.estadoCorriente[i] = estadoCorriente;
        }
        if (esSalidaBool){
            for (let i = 0; i < cantidad; i++){
                const salidaID = this.int32();
                const circuloID = this.int16();
                objetoEntregado.salidas[i].salidaReferencia = [salidaID, circuloID];
            }
        }else{
            for (let i = 0; i < cantidad; i++){
                const entradaID = this.int32();
                const circuloID = this.int16();
                objetoEntregado.entradas[i].entradaReferencia = [entradaID, circuloID];
            }
        }
    }
    funcionutilizable(nodo, f){
        let vectorInicio = new Vector2(this.float32(), this.float32());
        const funcionUsada = this.int32();
        let objetoEntregado = new FuncionUtilizable(vectorInicio, f, funcionUsada, undefined, false, false);
        const estados = this.int16();
        for (let i = 0; i < estados; i++){
            const estado = this.int8();
            objetoEntregado.estado[i] = estado;
        }
        const estadosCorriente = this.int16();
        for (let i = 0; i < estadosCorriente; i++){
            const estadoCorriente = this.int8();
            objetoEntregado.estadoCorriente[i] = estadoCorriente;
        }
        const cantidadSalidas = this.int16();
        for (let i = 0; i < cantidadSalidas; i++){
            if (i > 0){
                objetoEntregado.salidas.push(new CirculoUtil(objetoEntregado.inicio.valor, false, f, 6, new Vector2(0,0), objetoEntregado, undefined, false));
            }
            const salidaID = this.int32();
            const circuloID = this.int16();
            objetoEntregado.salidas[i].salidaReferencia = [salidaID, circuloID];
        }
        const cantidadEntradas = this.int16();
        for (let i = 0; i < cantidadEntradas; i++){
            if (i > 0){
                objetoEntregado.entradas.push(new CirculoUtil(objetoEntregado.inicio.valor, true, f, 6, new Vector2(0,0), objetoEntregado, undefined, false));
            }
            const entradaID = this.int32();
            const circuloID = this.int16();
            objetoEntregado.entradas[i].entradaReferencia = [entradaID, circuloID];
        }     
    }
    fuente(tipoDeObjeto, f){
        let vectorInicio = new Vector2(this.float32(), this.float32());
        let vectorFinal = new Vector2(this.float32(), this.float32());
        let objetoEntregado = undefined;
        if (tipoDeObjeto == 0x04){
            objetoEntregado = new BotonAccionable(vectorInicio, vectorFinal, 10, f);
        }else if (tipoDeObjeto == 0x03){
            objetoEntregado = new Fuente(vectorInicio, vectorFinal, 10, f);
        }
        const estaActivo = this.int8();
        let estaActivoBool = estaActivo === 1 ? true : false;
        objetoEntregado.activo = estaActivoBool;
        if (estaActivoBool){
            objetoEntregado.estado[0] = 1;
            objetoEntregado.estadoCorriente[0] = 1;
            agregarAFuentesActivas(objetoEntregado);
        }
        const salidaID = this.int32();
        const circuloID = this.int16();
        objetoEntregado.salidas[0].salidaReferencia = [salidaID, circuloID];
    }
    clock(f){
        let vectorInicio = new Vector2(this.float32(), this.float32());
        let vectorFinal = new Vector2(this.float32(), this.float32());
        const activo = this.int8() === 1;
        const estado = this.int8() === 1 ? 1 : 0;
        const frecuenciaHz = this.float32();
        const objetoEntregado = new Clock(vectorInicio, vectorFinal, 10, f, frecuenciaHz);
        objetoEntregado.activo = activo;
        objetoEntregado.estado[0] = estado;
        objetoEntregado.estadoCorriente[0] = estado;
        const salidaID = this.int32();
        const circuloID = this.int16();
        objetoEntregado.salidas[0].salidaReferencia = [salidaID, circuloID];
    }
}

async function cargar_ruta(ruta) {
    try {
        const response = await fetch(ruta);
        if (!response.ok) {
            throw new Error(`No se pudo cargar ${ruta} (HTTP ${response.status})`);
        }
        const blob = await response.blob();
        const archivo = new File(
            [blob],
            ruta.split("/").pop(),
            { type: blob.type }
        );
        return archivo;
    } catch (err) {
        if (window.location.protocol === "file:") {
            alert("No se pueden cargar presets abriendo el HTML directamente (file://). Abre el proyecto con un servidor local (por ejemplo Live Server en VS Code o python -m http.server).");
        } else {
            alert("Error al cargar el archivo: " + err.message);
        }
        throw err;
    }
}

let guardar = document.getElementById("guardarProyecto");
guardar.addEventListener('click', guardarProyecto);

async function guardarProyecto(){
    const soportaCompresion = 'CompressionStream' in window && 'DecompressionStream' in window;
    let proyecto = new ProyectoBinario;
    // HEADER 16 BYTES
    proyecto.int8(0x4D); // M
    proyecto.int8(0x41); // A
    proyecto.int8(0x47); // G
    proyecto.int8(0x47); // G
    proyecto.int8(0x49); // I
    proyecto.int8(0x43); // C
    proyecto.int8(0x49); // I
    proyecto.int8(0x52); // R
    proyecto.int8(0x43); // C
    proyecto.int8(0x55); // U
    proyecto.int8(0x49); // I
    proyecto.int8(0x54); // T
    proyecto.int32(versionMIC); // Version del MIC
    // CAMARA 12 BYTES
    proyecto.float32(cam.posicion.x); 
    proyecto.float32(cam.posicion.y);
    proyecto.float32(cam.zoom);
    // CANTIDAD DE FUNCIONES
    proyecto.int16(nodos.length);
    // NOMBRES FUNCIONES
    for(let i = 0; i < nombresFunciones.length; i++){
        proyecto.string(nombresFunciones[i]);
    }
    // FUNCIONES EN CADA UNO
    for (let i in nodos){
        let funcion = nodos[i];
        proyecto.int32(funcion.length);
        for (let n = 0; n < funcion.length; n++){
            let nodo = funcion[n];
            proyecto.tipoDeNodo(nodo, n+1);
        }
    }
    // COMENTARIOS OPCIONALES (solo si existen, mantiene 100% compatibilidad)
    let hayComentarios = false;
    for (let i = 0; i < comentarios.length; i++){
        if (comentarios[i] && comentarios[i].length > 0){
            hayComentarios = true;
            break;
        }
    }
    if (hayComentarios){
        proyecto.int8(0x43); // C
        proyecto.int8(0x4D); // M
        proyecto.int8(0x4E); // N
        proyecto.int8(0x54); // T
        for (let i = 0; i < nodos.length; i++){
            const listaCom = comentarios[i] || [];
            proyecto.int32(listaCom.length);
            for (let c = 0; c < listaCom.length; c++){
                const com = listaCom[c];
                proyecto.float32(com.inicio.valor.x);
                proyecto.float32(com.inicio.valor.y);
                proyecto.float32(com.tamaño.x);
                proyecto.float32(com.tamaño.y);
                proyecto.float32(com.flecha.valor.x);
                proyecto.float32(com.flecha.valor.y);
                proyecto.string(com.texto || "");
            }
        }
    }
    // DESCARGAR ARCHIVO
    const blob = new Blob(
        [proyecto.buffer()],
        { type: "application/octet-stream" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "circuito.icircuit";
    a.click();
    URL.revokeObjectURL(url);
}

let arrayHeader = [0x4D,0x41,0x47,0x47,0x49,0x43,0x49,0x52,0x43,0x55,0x49,0x54, versionMIC, 0, 0, 0];

async function cargarProyecto(archivo){
    if (!archivo) return;
    let buffer = await archivo.arrayBuffer();
    const lector = new CargarBinario(buffer);
    const headerAbierto = lector.header();
    for(let i = 0; i < arrayHeader.length; i++){
        if (arrayHeader[i] != headerAbierto[i]){
            console.error("EL ARCHIVO NO ES COMPATIBLE O ES UNA VERSION DISTINTA.");
            return;
        }
    }
    cargando = true;
    try {
        bloqueSeleccionado = undefined;
        nodosSeleccionados = [];
        cajaSeleccion = undefined;
        shiftArrastrando = false;
        shiftInicioMouse = undefined;
        mouseLClick = false;
        for (let i in abrirFuncionBotones){
            abrirFuncionBotones[i].parentNode.removeChild(abrirFuncionBotones[i]);
        }
        abrirFuncionBotones = [];
        nombresFunciones = [];
        cam.posicion.x = lector.float32();
        cam.posicion.y = lector.float32();
        cam.zoom = lector.float32();
        if (!isFinite(cam.zoom) || cam.zoom <= 0){
            cam.zoom = 1;
        }else{
            cam.zoom = Math.min(Math.max(cam.zoom, zoomIntervalo.x), zoomIntervalo.y);
        }
        gapCuadriculaCamara = gapCuadricula * cam.zoom;
        widthCuadriculaCamara = widthCuadricula * cam.zoom;
        necesitaDibujar = true;
        necesitaSeñalElectrica = true;
        agregarFlagEliminar();    
        nodos = [];
        comentarios = [];
        interactuable = [];
        fuentesActivas = [];
        clocksActivos = [];
        funcionesBotones = [];
        corrientesDibujables = [];
        nodosSeñalElectrica = [];
        nodosDiferidos = [];
        pasosSinCambioExterno = 0;
        tiempoSimulacion = 0;
        funcionActual = 0;
        const cantidadFunciones = lector.int16();
        // NOMBRES FUNCIONES
        for (let i = 0; i < cantidadFunciones-1; i++){
            let texto = lector.string();
            nombresFunciones.push(texto);
        }
        for (let i = 0; i < cantidadFunciones; i++){
            nodos.push([]);
            comentarios.push([]);
            interactuable.push([]);
            corrientesDibujables.push([]);
            const cantidadNodos = lector.int32();
            for (let n = 0; n < cantidadNodos; n++){
                lector.crearObjeto(i);
            }
            if (i != 0){
                let botonAgregarFuncion = document.createElement("p");
                let botonNuevo = document.getElementById("mainFuncion").cloneNode();
                botonNuevo.agregarFuncion = botonAgregarFuncion;
                botonNuevo.val = Number(i);
                botonNuevo.textContent = nombresFunciones[botonNuevo.val-1];
                document.getElementById("verFunciones").appendChild(botonNuevo);
                abrirFuncionBotones.push(botonNuevo);
                botonNuevo.addEventListener('dblclick', (evento) =>{
                    botonNuevo.contentEditable = 'true';
                    botonNuevo.focus();
                });
                botonNuevo.addEventListener('click', (evento) =>{
                    actualizarEspecifica(Number(funcionActual));
                    funcionActual = botonNuevo.val;
                    necesitaDibujar = true;
                });
                botonNuevo.addEventListener('contextmenu', (evento) => {
                    evento.preventDefault();
                    eliminarFuncion(botonNuevo.val);
                });
                botonNuevo.addEventListener('blur', (evento) => {
                    botonNuevo.contentEditable = 'false';
                    nombresFunciones[botonNuevo.val-1] = botonNuevo.textContent.trim();
                    botonAgregarFuncion.textContent = botonNuevo.textContent.trim();
                });
                botonNuevo.addEventListener('keydown', (evento) => {
                    if (evento.key === 'Enter') {
                        evento.preventDefault();
                        evento.currentTarget.blur();
                    }
                });
                botonAgregarFuncion.className = "img fondoOscuro";
                botonAgregarFuncion.textContent = nombresFunciones[botonNuevo.val-1];
                botonAgregarFuncion.val = botonNuevo.val;
                abrirFuncionBotones.push(botonAgregarFuncion);
                document.getElementById("menuObjetosFunciones").appendChild(botonAgregarFuncion);
                botonAgregarFuncion.addEventListener('click', (evento) => {
                    if (botonNuevo.val == funcionActual){
                        alert("No puedes poner la misma función dentro de si misma.");
                    }else{
                        let encontrado = false;
                        for (let c in funcionesBotones){
                            if (funcionesBotones[c].funcion == botonNuevo.val && funcionesBotones[c].funcionUsada == funcionActual){
                                encontrado = true;
                                alert("No puedes utilizar esta función aqui porque crearías un bucle.");
                            }
                        }
                        if (!encontrado){
                            new FuncionUtilizable(centroPantalla().mas(new Vector2(-100,0)), funcionActual, botonNuevo.val);
                        }
                    }
                });            
            }
        }
        // CONEXIONES
        for (let i = 0; i < nodos.length; i++){
            for (let n = 0; n < nodos[i].length; n++){
                if (nodos[i][n].salidas){
                    for (let s = 0; s < nodos[i][n].salidas.length; s++){
                        if (!Array.isArray(nodos[i][n].salidas[s].salidaReferencia)) continue;
                        let valores = [...nodos[i][n].salidas[s].salidaReferencia];
                        if (valores[0] > 0 && valores[0] <= nodos[i].length){
                            const destino = nodos[i][valores[0]-1];
                            const pinDestino = (destino instanceof ConjuntoCirculos && destino.salida)
                                ? destino.salidas[valores[1]]
                                : (destino.entradas ? destino.entradas[valores[1]] : undefined);
                            nodos[i][n].salidas[s].salidaReferencia = pinDestino;
                            if (pinDestino){
                                nodos[i][n].salidas[s].colorDibujable = colorMezcla;
                            }
                        }else{
                            nodos[i][n].salidas[s].salidaReferencia = undefined;
                        }
                    }
                }
                if (nodos[i][n].entradas){
                    for (let s = 0; s < nodos[i][n].entradas.length; s++){
                        if (!Array.isArray(nodos[i][n].entradas[s].entradaReferencia)) continue;
                        let valores = nodos[i][n].entradas[s].entradaReferencia;
                        if (valores[0] > 0 && valores[0] <= nodos[i].length){
                            const origen = nodos[i][valores[0]-1];
                            const pinOrigen = origen.salidas ? origen.salidas[valores[1]] : undefined;
                            nodos[i][n].entradas[s].entradaReferencia = pinOrigen;
                            if (pinOrigen){
                                nodos[i][n].entradas[s].colorDibujable = colorMezcla;
                            }
                        }else{
                            nodos[i][n].entradas[s].entradaReferencia = undefined;
                        }
                    }
                }
            }
        }
        // COMENTARIOS OPCIONALES (archivos antiguos terminan aqui sin entrar)
        if (lector.offset + 4 <= buffer.byteLength){
            const m0 = lector.int8(), m1 = lector.int8(), m2 = lector.int8(), m3 = lector.int8();
            if (m0 === 0x43 && m1 === 0x4D && m2 === 0x4E && m3 === 0x54){
                for (let i = 0; i < cantidadFunciones && lector.offset + 4 <= buffer.byteLength; i++){
                    const cantCom = lector.int32();
                    for (let c = 0; c < cantCom; c++){
                        const x = lector.float32();
                        const y = lector.float32();
                        const w = lector.float32();
                        const h = lector.float32();
                        const fx = lector.float32();
                        const fy = lector.float32();
                        const txt = lector.string();
                        new Comentario(new Vector2(x, y), new Vector2(w, h), new Vector2(fx, fy), txt, i);
                    }
                }
            }
        }
        await actualizarFunciones(true, false);
        for (let i = 0; i < nodos.length; i++){
            for (let n = 0; n < nodos[i].length; n++){
                if (nodos[i][n] instanceof FuncionUtilizable){
                    nodos[i][n].posicionEntradas(true);
                }
            }
        }
        await actualizarFunciones();
        nodosSeñalElectrica = [];
        for (let n = 0; n < nodos[0].length; n++){
            const nodo = nodos[0][n];
            if (nodo instanceof CableNot){
                const esperado = nodo.estadoCorriente[0] == 1 ? 0 : 1;
                const salRef = nodo.salidas[0] && nodo.salidas[0].salidaReferencia;
                const destDesinc = salRef && salRef.padre && salRef.padre.entradas && Number(salRef.padre.estadoCorriente[salRef.padre.entradas.indexOf(salRef)]) !== Number(nodo.estado[0]);
                if (Number(nodo.estado[0]) !== esperado || destDesinc){
                    agregarANodosSeñal(nodo);
                }
            }else if (nodo instanceof FuncionUtilizable || nodo instanceof Clock){
                agregarANodosSeñal(nodo);
            }
        }
        necesitaSeñalElectrica = true;
    } finally {
        cargando = false;
    }
    return;
}

const fileInput = document.getElementById("fileInput");
let cargar = document.getElementById("cargarProyecto");
cargar.addEventListener("click", async () => {
    const file = fileInput.files[0];
    if (!file) return;
    await cargarProyecto(file);
});

// Responder al usuario
dibujarNodos();

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    cam.conseguirCentro();
    necesitaDibujar = true;
});

// Permitir zoom in y zoom out
window.addEventListener("wheel", function(event) {
    const menuEl = document.getElementById("menu");
    if (menuEl){
        const r = menuEl.getBoundingClientRect();
        if (posicionMouse.x >= r.left && posicionMouse.x <= r.right && posicionMouse.y >= r.top && posicionMouse.y <= r.bottom){
            return;
        }
    }
    mouseNoScroll.inicioReal = new Vector2(20, canvas.height-((canvas.height/100)*67+80));
    mouseNoScroll.tamañoReal = new Vector2((canvas.width/100)*8+100, (canvas.height/100)*55+10);
    if (mouseNoScroll.contieneMouse(posicionMouse)){
        return;
    }
    let zoomAntes = cam.zoom;
    if (event.deltaY > 0 && cam.zoom != zoomIntervalo.x) {
        cam.zoom -= cam.zoom*zoomPorcentaje;
    }else if (event.deltaY < 0 && cam.zoom != zoomIntervalo.y) {
        cam.zoom += cam.zoom*zoomPorcentaje;
    }else{
        return;
    }
    gapCuadriculaCamara = gapCuadricula * cam.zoom;
    widthCuadriculaCamara = widthCuadricula * cam.zoom;
    cam.zoom = Math.min(Math.max(cam.zoom, zoomIntervalo.x), zoomIntervalo.y);
    cam.posicion = cam.posicion.menos(cam.centro.menos(posicionMouse).producto(zoomPorcentaje*3));
    necesitaDibujar = true;
}, { passive: true });

// Guardar posicion del mouse
window.addEventListener('mousemove', function(event) {
    movimientoClick = true;
    posicionMouse.x = event.clientX;
    posicionMouse.y = event.clientY;
    if (shiftInicioMouse != undefined && !mouseRueda && !bloqueSeleccionado && !editorComentarioActivo){
        if (shiftArrastrando || shiftInicioMouse.distancia(posicionMouse) > 5){
            shiftArrastrando = true;
            cajaSeleccion = {
                inicio: camaraAGlobal(shiftInicioMouse),
                fin: camaraAGlobal(posicionMouse)
            };
            seleccionarEnCaja(cajaSeleccion);
            necesitaDibujar = true;
        }
    }
});

// Detectar botones down
document.addEventListener('mousedown', function(event) {
    if (editorComentarioActivo) return;
    if (event.button === 1) {   
        mouseRueda = true;
    }else if(event.button === 0){
        if (event.target !== canvas) return;
        mouseLClick = true;
        if (event.shiftKey){
            shiftClickPendiente = true;
            if (!shiftArrastrando){
                shiftInicioMouse = new Vector2(posicionMouse.x, posicionMouse.y);
            }
            return;
        }
        clickIzquierdo();
    }
});

// Detectar botones up
document.addEventListener('mouseup', function(event) {
    if (event.button === 1) {   
        mouseRueda = false;
    }else if(event.button === 0){
        mouseLClick = false;
        if (shiftClickPendiente){
            shiftClickPendiente = false;
            if (shiftArrastrando && cajaSeleccion){
                seleccionarEnCaja(cajaSeleccion);
                shiftArrastrando = false;
                cajaSeleccion = undefined;
                shiftInicioMouse = event.shiftKey ? new Vector2(posicionMouse.x, posicionMouse.y) : undefined;
                necesitaDibujar = true;
            }else{
                const obj = buscarObjetoSeleccionableEnMouse();
                if (obj){
                    const idx = nodosSeleccionados.indexOf(obj);
                    if (idx === -1){
                        nodosSeleccionados.push(obj);
                    }else{
                        nodosSeleccionados.splice(idx, 1);
                    }
                    necesitaDibujar = true;
                }
                if (!event.shiftKey){
                    shiftInicioMouse = undefined;
                }
            }
            return;
        }
        if(bloqueSeleccionado != undefined){
            clickIzquierdoSoltado();
        }
    }
});

canvas.addEventListener('dblclick', function() {
    if (cargando || editorComentarioActivo) return;
    if (comentarios[funcionActual]){
        for (let i = comentarios[funcionActual].length - 1; i >= 0; i--){
            if (comentarios[funcionActual][i].contieneMouse(posicionMouse)){
                abrirEditorComentario(comentarios[funcionActual][i]);
                return;
            }
        }
    }
    for (let i = nodos[funcionActual].length - 1; i >= 0; i--){
        const nodo = nodos[funcionActual][i];
        if (nodo instanceof Clock && nodo.contieneMouse(posicionMouse)){
            abrirEditorClock(nodo);
            return;
        }
    }
});

canvas.addEventListener('contextmenu', function(event) {
    if (cargando || editorComentarioActivo) return;
    posicionMouse.x = event.clientX;
    posicionMouse.y = event.clientY;
    for (let i = nodos[funcionActual].length - 1; i >= 0; i--){
        const nodo = nodos[funcionActual][i];
        if (nodo instanceof Clock && nodo.contieneMouse(posicionMouse)){
            event.preventDefault();
            abrirEditorClock(nodo);
            return;
        }
    }
});

let toquePaneo = false;
canvas.addEventListener('touchstart', function(event) {
    if (editorComentarioActivo) return;
    if (event.touches.length === 2){
        toquePaneo = true;
        mouseRueda = true;
        mouseLClick = false;
        const cx = (event.touches[0].clientX + event.touches[1].clientX) / 2;
        const cy = (event.touches[0].clientY + event.touches[1].clientY) / 2;
        posicionMouse.x = cx;
        posicionMouse.y = cy;
        posicionMouseAnteriorFrame.x = cx;
        posicionMouseAnteriorFrame.y = cy;
        event.preventDefault();
    }else if (event.touches.length === 1){
        toquePaneo = false;
        const t = event.touches[0];
        posicionMouse.x = t.clientX;
        posicionMouse.y = t.clientY;
        posicionMouseAnteriorFrame.x = t.clientX;
        posicionMouseAnteriorFrame.y = t.clientY;
        mouseLClick = true;
        clickIzquierdo();
        event.preventDefault();
    }
}, { passive: false });

canvas.addEventListener('touchmove', function(event) {
    if (editorComentarioActivo) return;
    if (toquePaneo && event.touches.length >= 2){
        posicionMouse.x = (event.touches[0].clientX + event.touches[1].clientX) / 2;
        posicionMouse.y = (event.touches[0].clientY + event.touches[1].clientY) / 2;
        event.preventDefault();
    }else if (event.touches.length === 1){
        movimientoClick = true;
        posicionMouse.x = event.touches[0].clientX;
        posicionMouse.y = event.touches[0].clientY;
        event.preventDefault();
    }
}, { passive: false });

canvas.addEventListener('touchend', function(event) {
    if (toquePaneo && event.touches.length < 2){
        mouseRueda = false;
        toquePaneo = false;
    }
    if (event.touches.length === 0){
        mouseLClick = false;
        if (bloqueSeleccionado != undefined){
            clickIzquierdoSoltado();
        }
    }
});

window.addEventListener('keydown', function(event) {
    const el = document.activeElement;
    if (editorComentarioActivo || (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable))){
        return;
    }
    if (event.key === "Shift"){
        if (!shiftInicioMouse && !mouseRueda && !bloqueSeleccionado){
            shiftInicioMouse = new Vector2(posicionMouse.x, posicionMouse.y);
        }
        return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c"){
        if (nodosSeleccionados.length > 0){
            event.preventDefault();
            copiarSeleccionados();
        }
        return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "v"){
        if (portapapeles && portapapeles.items.length > 0){
            event.preventDefault();
            pegarPortapapeles();
        }
        return;
    }
    if (event.key === "Delete" || event.key === "Backspace"){
        if (nodosSeleccionados.length > 0){
            event.preventDefault();
            eliminarSeleccionados();
        }
        return;
    }
    if (event.key === "Escape"){
        nodosSeleccionados = [];
        cajaSeleccion = undefined;
        shiftArrastrando = false;
        shiftInicioMouse = undefined;
        necesitaDibujar = true;
    }
});

window.addEventListener('keyup', function(event) {
    if (event.key === "Shift"){
        if (shiftArrastrando && cajaSeleccion){
            seleccionarEnCaja(cajaSeleccion);
        }
        shiftInicioMouse = undefined;
        shiftArrastrando = false;
        shiftClickPendiente = false;
        cajaSeleccion = undefined;
        necesitaDibujar = true;
    }
});

// Responder a la interacción del usuario con el menú
let frameMenuPrincipal = document.getElementById("menuPrincipal");
let salir = document.getElementById("volverPrincipal");
let btnCables = document.getElementById("menuPrincipalCables");
let btnFuentes = document.getElementById("menuPrincipalFuentes");
let btnLuces = document.getElementById("menuPrincipalLuces");
let btnFunciones = document.getElementById("menuPrincipalFunciones");
let frameCables = document.getElementById("menuObjetosCables");
let frameFuentes = document.getElementById("menuObjetosFuentes");
let frameLuces = document.getElementById("menuObjetosLuces");
let frameFunciones = document.getElementById("menuObjetosFunciones");

salir.addEventListener('click', (evento) =>{
    menuPrincipal.className = "active";
    salir.className = "hidden botonSuperior";
    frameCables.className = "hidden menuObjetos cables";
    frameFuentes.className = "hidden menuObjetos fuentes";
    frameLuces.className = "hidden menuObjetos luces";
    frameFunciones.className = "hidden menuObjetos funciones";
});

btnCables.addEventListener('click', (evento) => {
    menuPrincipal.className = "hidden";
    salir.className = "active botonSuperior";
    frameCables.className = "active menuObjetos cables";
});

btnFuentes.addEventListener('click', (evento) => {
    menuPrincipal.className = "hidden";
    salir.className = "active botonSuperior";
    frameFuentes.className = "active menuObjetos fuentes";
});

btnLuces.addEventListener('click', (evento) => {
    menuPrincipal.className = "hidden";
    salir.className = "active botonSuperior";
    frameLuces.className = "active menuObjetos luces";
});

btnFunciones.addEventListener('click', (evento) => {
    menuPrincipal.className = "hidden";
    salir.className = "active botonSuperior";
    frameFunciones.className = "active menuObjetos funciones";
});

let btncableComun = document.getElementById("cableComun");
let btncable2Salidas = document.getElementById("cable2Salidas");
let btncable2Entradas = document.getElementById("cable2Entradas");
let btncableAnd = document.getElementById("cableAnd");
let btnlampara = document.getElementById("lampara");
let btnlampara3Colores = document.getElementById("lampara3Colores");
let btnBoton = document.getElementById("boton");
let btnFuente = document.getElementById("fuente");
let btnClock = document.getElementById("clock");
let btncableNot = document.getElementById("cableNot");

btncableComun.addEventListener('click', (evento) => {spawnMedio("cableComun");});
btncable2Salidas.addEventListener('click', (evento) => {spawnMedio("cable2Salidas");});
btncable2Entradas.addEventListener('click', (evento) => {spawnMedio("cable2Entradas");});
btncableAnd.addEventListener('click', (evento) => {spawnMedio("cableAnd");});
btnlampara.addEventListener('click', (evento) => {spawnMedio("lampara");});
btnlampara3Colores.addEventListener('click', (evento) => {spawnMedio("lampara3Colores");});
btnBoton.addEventListener('click', (evento) => {spawnMedio("boton");});
btnFuente.addEventListener('click', (evento) => {spawnMedio("fuente");});
if (btnClock){
    btnClock.addEventListener('click', (evento) => {spawnMedio("clock");});
}
btncableNot.addEventListener('click', (evento) => {spawnMedio("cableNot");});

let btnverCargas = document.getElementById("verCargas");
let btnComentario = document.getElementById("comentario");
if (btnComentario){
    btnComentario.addEventListener('click', () => {spawnMedio("comentario");});
}

verCargas.addEventListener('click', (evento) => {
    verCorriente = !verCorriente;
    if (verCorriente){
        verCargas.className ="botonSuperior"; 
    }else{
        verCargas.className="noVerCargas botonSuperior";
    }
    tomarValorTiempoCorrespondiente();
    necesitaSeñalElectrica = true;
    necesitaDibujar = true;
});

let textCargas = document.getElementById("tiempoCargas");
textCargas.addEventListener('input', (evento) => {
    tomarValorTiempoCorrespondiente();
});

// Responder a la interacción del usuario con el menu funciones
let btnAñadirFuncion = document.getElementById("añadirFuncion");
btnAñadirFuncion.addEventListener('click', (evento) =>{
    funcionActual = nodos.length;
    corrientesDibujables.push([]);
    interactuable.push([]);
    nodos.push([]);
    comentarios.push([]);
    new ConjuntoCirculos(centroPantalla().menos(new Vector2(200, 0)), funcionActual, 1, true);
    new ConjuntoCirculos(centroPantalla().mas(new Vector2(150, 0)), funcionActual, 1, false);
    necesitaDibujar = true;
    nombresFunciones.push("FuncionNueva");
    let botonAgregarFuncion = document.createElement("p");
    let botonNuevo = document.getElementById("mainFuncion").cloneNode();
    botonNuevo.agregarFuncion = botonAgregarFuncion;
    botonNuevo.val = Number(funcionActual);
    botonNuevo.textContent = "FuncionNueva";
    document.getElementById("verFunciones").appendChild(botonNuevo);
    abrirFuncionBotones.push(botonNuevo);
    botonNuevo.addEventListener('dblclick', (evento) =>{
        botonNuevo.contentEditable = 'true';
        botonNuevo.focus();
    });
    botonNuevo.addEventListener('click', (evento) =>{
        actualizarEspecifica(Number(funcionActual));
        funcionActual = botonNuevo.val;
        necesitaDibujar = true;
    });
    botonNuevo.addEventListener('contextmenu', (evento) => {
        evento.preventDefault();
        eliminarFuncion(botonNuevo.val);
    });
    botonNuevo.addEventListener('blur', (evento) => {
        botonNuevo.contentEditable = 'false';
        nombresFunciones[botonNuevo.val-1] = botonNuevo.textContent.trim();
        botonAgregarFuncion.textContent = botonNuevo.textContent.trim();
    });
    botonNuevo.addEventListener('keydown', (evento) => {
        if (evento.key === 'Enter') {
            evento.preventDefault();
            evento.currentTarget.blur();
        }
    });
    botonAgregarFuncion.className = "img fondoOscuro";
    botonAgregarFuncion.textContent = "FuncionNueva";
    botonAgregarFuncion.val = botonNuevo.val;
    abrirFuncionBotones.push(botonAgregarFuncion);
    document.getElementById("menuObjetosFunciones").appendChild(botonAgregarFuncion);
    botonAgregarFuncion.addEventListener('click', (evento) => {
        if (botonNuevo.val == funcionActual){
            alert("No puedes poner la misma función dentro de si misma.");
        }else{
            let encontrado = false;
            for (let i in funcionesBotones){
                if (funcionesBotones[i].funcion == botonNuevo.val && funcionesBotones[i].funcionUsada == funcionActual){
                    encontrado = true;
                    alert("No puedes utilizar esta función aqui porque crearías un bucle.");
                }
            }
            if (!encontrado){
                new FuncionUtilizable(centroPantalla().mas(new Vector2(-100,0)), funcionActual, botonNuevo.val);
            }
        }
    });
    actualizarEspecifica(Number(funcionActual));
});

let btnMainFuncion = document.getElementById("mainFuncion");
btnMainFuncion.addEventListener('click', (evento) =>{
    actualizarEspecifica(Number(funcionActual));
    funcionActual = 0;
    necesitaDibujar = true;
});

// PRESETS
const presetsButton = document.getElementById("presetsButton");
const presets = document.getElementById("presets");
presetsButton.addEventListener("click", () => {
    presets.classList.toggle("open");
});

document.getElementById("presetCompuertas").addEventListener("click", async () => {
    let arch = await cargar_ruta("./presets/CompuertasLogicas.icircuit");
    await cargarProyecto(arch);
});

document.getElementById("presetContador").addEventListener("click", async () => {
    let arch = await cargar_ruta("./presets/Contador4Bits.icircuit");
    await cargarProyecto(arch);
});

document.getElementById("presetSemaforo").addEventListener("click", async () => {
    let arch = await cargar_ruta("./presets/Semaforo.icircuit");
    await cargarProyecto(arch);
});

document.getElementById("presetALU").addEventListener("click", async () => {
    let arch = await cargar_ruta("./presets/ALU4Bits.icircuit");
    await cargarProyecto(arch);
});

document.getElementById("presetCPU4Anterior").addEventListener("click", async () => {
    let arch = await cargar_ruta("./presets/CPU4bitsANTERIOR.icircuit");
    await cargarProyecto(arch);
});

document.getElementById("presetCPU4Better").addEventListener("click", async () => {
    let arch = await cargar_ruta("./presets/CPU4BitsBETTER.icircuit");
    await cargarProyecto(arch);
});

// Dibujar Frames
let ultimoTiempo = new Date().getTime();
let contadorTiempo = 0;
let contadorFPS = 0;
let mouseNoScroll = new RectDetecter(new Vector2(20, (canvas.height/100)*67+80), new Vector2((canvas.width/100)*8+100), (canvas.height/100)*55+10);

async function ciclo() {
    let actualTiempo = new Date().getTime();
    let tiempoDelta = (actualTiempo - ultimoTiempo)/1000.0;
    fps = Math.round(1.0/tiempoDelta);
    contadorTiempo += tiempoDelta;
    contadorFPS++;
    eventDiferencia = posicionMouseAnteriorFrame.menos(posicionMouse).producto(1.0/cam.zoom);
    if (eventDiferencia.x != 0 || eventDiferencia.y != 0){
        if (mouseRueda){
            cam.posicion = cam.posicion.mas(eventDiferencia);
            necesitaDibujar = true;
        }
        if (!mouseRueda && mouseLClick && bloqueSeleccionado != undefined){
            if (nodosSeleccionados.length > 1 && nodosSeleccionados.indexOf(bloqueSeleccionado) !== -1){
                const conjunto = new Set(nodosSeleccionados);
                for (let i = 0; i < nodosSeleccionados.length; i++){
                    nodosSeleccionados[i].mover(eventDiferencia, conjunto);
                }
            }else{
                bloqueSeleccionado.mover(eventDiferencia);
                desconectarConexiones(bloqueSeleccionado);
            }
            necesitaDibujar = true;
        }
    }
    if (!verCorriente){
        corrientesDibujables[funcionActual] = [];
    }
    if (corrientesDibujables[funcionActual] && corrientesDibujables[funcionActual].length > 0){
        necesitaDibujar = true;
    }
    if (!cargando && tiempoDelta > 0){
        for (let i = 0; i < clocksActivos.length; i++){
            const clk = clocksActivos[i];
            if (!clk || clk.estaEliminado || !clk.activo) continue;
            if (clk.funcion !== 0 && clk.funcion !== funcionActual) continue;
            const semiPeriodo = 0.5 / Math.max(0.05, Math.min(50, clk.frecuenciaHz || 1));
            clk.tiempoAcumulado += tiempoDelta;
            if (clk.tiempoAcumulado >= semiPeriodo){
                clk.tiempoAcumulado -= semiPeriodo;
                if (clk.tiempoAcumulado >= semiPeriodo) clk.tiempoAcumulado = 0;
                clk.estadoCorriente[0] = clk.estadoCorriente[0] == 1 ? 0 : 1;
                clk.estado[0] = clk.estadoCorriente[0];
                pasosSinCambioExterno = 0;
                agregarANodosSeñal(clk);
                necesitaDibujar = true;
            }
        }
    }
    if (necesitaSeñalElectrica){
        necesitaSeñalElectrica = false;
        for (let i = 0; i < fuentesActivas.length; i++){
            if (fuentesActivas[i] && !fuentesActivas[i].estaEliminado){
                agregarANodosSeñal(fuentesActivas[i]);
            }
        }
    }
    if (nodosSeñalElectrica.length === 0 && nodosDiferidos.length === 0){
        tiempoSimulacion = frecuenciaFlujo;
    }else{
        tiempoSimulacion += tiempoDelta;
    }
    if (!cargando && !simulandoPaso && (nodosSeñalElectrica.length > 0 || nodosDiferidos.length > 0) && tiempoSimulacion >= frecuenciaFlujo){
        simulandoPaso = true;
        let pasos = 0;
        const maxPasosPorFrame = verCorriente ? 1 : 20;
        tiempoSimulacion = Math.min(tiempoSimulacion, maxPasosPorFrame * frecuenciaFlujo);
        while (tiempoSimulacion >= frecuenciaFlujo && pasos < maxPasosPorFrame && (nodosSeñalElectrica.length > 0 || nodosDiferidos.length > 0)){
            tiempoSimulacion -= frecuenciaFlujo;
            await pasoSeñalElectrica();
            pasos++;
        }
        if (nodosSeñalElectrica.length === 0 && nodosDiferidos.length === 0){
            tiempoSimulacion = frecuenciaFlujo;
        }
        simulandoPaso = false;
    }
    if (verCorriente){
        for (let i = 0; i < corrientesDibujables.length; i++){
            for (let j = 0; j < corrientesDibujables[i].length; j++){
                let corriente = corrientesDibujables[i][j];
                if (corriente.nodo != undefined){
                    let distanciaInicial = corriente.nodo.posicion.distancia(corriente.final);
                    corriente.nodo.posicion = corriente.nodo.posicion.mas(corriente.movimiento.producto(tiempoDelta));
                    if (corriente.nodo.padre != undefined && (corriente.nodo.padre.estaEliminado || corriente.nodo.padre.estado == 0)){
                        corriente.terminar();
                        corrientesDibujables[i].splice(j, 1);
                        j--;
                    }else if(corriente.nodo.posicion.distancia(corriente.final) >= distanciaInicial || isNaN(corriente.nodo.posicion.distancia(corriente.final))){
                        corriente.terminar();
                        corrientesDibujables[i].splice(j, 1);
                        j--;
                    }
                }
            }
        }
    }
    if (necesitaDibujar){
        actualizarNodos();
        necesitaDibujar = false;
    }
    if (verCorriente){
        if (contadorTiempo >= frecuenciaFlujo){
            contadorTiempo = 0;
            for (let e in nodos[funcionActual]){
                nodos[funcionActual][e].transformarCorriente();
            }
        }
    }
    posicionMouseAnteriorFrame.x = posicionMouse.x;
    posicionMouseAnteriorFrame.y = posicionMouse.y;
    ultimoTiempo = actualTiempo;
    requestAnimationFrame(ciclo);
}

// Empezar programa
ciclo();
