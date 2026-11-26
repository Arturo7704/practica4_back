import { ObjectId } from "mongodb";

export  type PersonasT = {

    _id?: ObjectId,

    nombre: string,

    edad: number,

    email: string,

    asignaturas?: ClasesT[] | ObjectId[] | string[]

}



export  type ClasesT = {

    _id?: ObjectId,

    nombre: string,

    creditos: number,

    curso: number,

    alumnos?: PersonasT[] | ObjectId[] | string[]

}



 export type PersonasTPatch = {

    nombre?: string,

    edad?: number,

    email?: string,

    asignaturas?: ClasesT[] | ObjectId[] | string[]

}


export type ClasesTPatch = {

    nombre?: string,

    creditos?: number,

    curso?: number,

    alumnos?: PersonasT[] | ObjectId[] | string[]

}