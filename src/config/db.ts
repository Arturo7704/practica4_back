import { Collection, MongoClient} from "mongodb";
import { PersonasT, ClasesT } from "../models/types";


const client = new MongoClient("mongodb+srv://arturoma7704_db_user:iJaRsbnj8RmYZ3C2@cluster0.sycklsy.mongodb.net/");



let alumnosCollection: Collection<PersonasT>;
let asignaturasCollection: Collection<ClasesT>;

export const connectDB = async () => {
    await client.connect();

    const db= client.db("Vicio");

    asignaturasCollection = db.collection<ClasesT>("asignaturas");
    alumnosCollection = db.collection<PersonasT>("alumnos");

    console.log("Te has conectado al mondongo perfecto");
};


export const getAsignaturasCollection = () => {
    return asignaturasCollection;
}

export const getAlumnosCollection = () => {
    return alumnosCollection;
}