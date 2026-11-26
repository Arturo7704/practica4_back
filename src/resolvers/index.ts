import { ObjectId } from "mongodb";
import { getAlumnosCollection, getAsignaturasCollection } from "../config/db";
import  type  {PersonasT, PersonasTPatch, ClasesT, ClasesTPatch} from "../models/types";


const checkAlumnosExisten = async(alumnos: ObjectId[]) => {
    const collection = getAlumnosCollection();

    const alumnosQueExisten = await collection.find({íd:{$in: alumnos}}).toArray();
    if(alumnosQueExisten.length !== alumnos.length){
        throw new Error("Algunos alumnos no existen")
    }
}

const checkAsignaturasExisten = async(asignaturas: ObjectId[]) => {
    const collection = getAsignaturasCollection();

    const asignaturasQueExisten = await collection.find({íd:{$in: asignaturas}}).toArray();
    if(asignaturasQueExisten.length !== asignaturas.length){
        throw new Error("Algunas asignaturas no existen")
    }
}


export const resolvers = {

    Query:{
        alumnos: async() => {
            const collection = getAlumnosCollection();

            return await collection.find().toArray();
        },
        alumno: async (_: unknown, args: { id: string}) => {
            const collection = getAlumnosCollection();

            return await collection.findOne({
                _id: new ObjectId(args.id)
            });
        },
        alumnosPorEdad: async (_:unknown, args: { edad: number}) => {
            const collection = getAlumnosCollection();

            return await collection.find({
                edad: args.edad
            }).toArray();
        },
        asignaturas: async () => {
            const collection = getAsignaturasCollection();
            return await collection.find().toArray();
        },
        asignatura: async (_: unknown, args: { id: string}) => {
            const collection = getAsignaturasCollection();

            return await collection.findOne({
                _id: new ObjectId(args.id)
            });
        },
        asignaturasPorCurso: async (_:unknown, args: { curso: number}) => {
            const collection = getAsignaturasCollection();

            return await collection.find({
                curso: args.curso
            }).toArray();
        },
        alumnosPorAsignatura: async (_:unknown, args: { asignaturaId: string}) => {
            const collection = getAsignaturasCollection();

            const asignatura =  await collection.findOne({
                _id: new ObjectId(args.asignaturaId)
            });

            return asignatura?.alumnos;
        },
        asignaturasPorAlumno: async (_:unknown, args: { alumnoId: string}) => {
            const collection = getAlumnosCollection();

            const alumno =  await collection.findOne({
                _id: new ObjectId(args.alumnoId)
            });

            return alumno?.asignaturas;
        }

    },

    Mutation:{
        crearAlumno: async (_:unknown, args: { input : PersonasT }) => {
            const collection = getAlumnosCollection();
            
            //Nuevo encadenado
            const nuevoAlumno: PersonasT = {
                ...args.input,
                asignaturas: args.input.asignaturas ? args.input.asignaturas.map(idAsignatura => new ObjectId(idAsignatura as string)) : []
            }

            await checkAsignaturasExisten(nuevoAlumno.asignaturas as ObjectId[]);

            const insertada = await collection.insertOne(nuevoAlumno);
            
            return {
                _id : insertada.insertedId,
                asignaturas: args.input.asignaturas ? args.input.asignaturas : [],
                ...nuevoAlumno
            }
        },


        actualizarAlumno: async (_:unknown, args: {id: string, input: PersonasTPatch})=>{
            const collection = getAlumnosCollection();

            //para encadenados 
            if(args.input.asignaturas){
                await checkAsignaturasExisten(args.input.asignaturas.map(idecito => new ObjectId(idecito as string)))
            }


            return await collection.findOneAndUpdate(
                {
                    _id: new ObjectId(args.id)
                },
                {
                    $set: args.input.asignaturas ? {
                        ...args.input,
                        cast: args.input.asignaturas.map(idesito=> new ObjectId(idesito as string))
                    }: args.input
                    
                },
                {
                    returnDocument: "after"
                }
            );
        },
        
        eliminarAlumno: async (_:unknown, args: { id: string }) => {
            const collection = getAlumnosCollection();

            return await collection.findOneAndDelete(
                {
                    _id: new ObjectId(args.id)
                }
            )
        },

        crearAsignatura: async (_:unknown, args: {input: ClasesT}) => {
            const collection = getAsignaturasCollection();
            
            //Nuevo encadenado
            const nuevaAsignatura: ClasesT = {
                ...args.input,
                alumnos: args.input.alumnos ? args.input.alumnos.map(idAlumno => new ObjectId(idAlumno as string)): []
            }

            await checkAlumnosExisten(nuevaAsignatura.alumnos as ObjectId[]);

            const insertada = await collection.insertOne(nuevaAsignatura);
            
            return {
                _id : insertada.insertedId,
                alumnos: args.input.alumnos ? args.input.alumnos : [],
                ...nuevaAsignatura
            }
        },

        actualizarAsignatura: async (_:unknown, args: {id: string, input: ClasesTPatch})=>{
            const collection = getAsignaturasCollection();

            //para encadenados 
            if(args.input.alumnos){
                await checkAsignaturasExisten(args.input.alumnos.map(idecito => new ObjectId(idecito as string)))
            }


            return await collection.findOneAndUpdate(
                {
                    _id: new ObjectId(args.id)
                },
                {
                    $set: args.input.alumnos ? {
                        ...args.input,
                        cast: args.input.alumnos.map(idesito=> new ObjectId(idesito as string))
                    }: args.input
                    
                },
                {
                    returnDocument: "after"
                }
            );
        },

        eliminarAsignatura: async (_:unknown, args: { id: string }) => {
            const collection = getAsignaturasCollection();

            return await collection.findOneAndDelete(
                {
                    _id: new ObjectId(args.id)
                }
            )
        },

        matricularAlumno: async (_:unknown,  args: { alumnoId: string, asignaturaId: string}) => {
            const collection = getAsignaturasCollection();
            const collection2 = getAlumnosCollection();

            const alumno = await collection2.findOne({ _id: new ObjectId(args.alumnoId) });
            if (!alumno) {
                throw new Error("El alumno no existe");
            }

            const asignatura = await collection.findOne({ _id: new ObjectId(args.asignaturaId) });
            if (!asignatura) {
                throw new Error("La asignatura no existe");
            }



            // Actualizar el alumno para agregar la asignatura
            await collection2.findOneAndUpdate(
                { _id: new ObjectId(args.alumnoId) },
                { $set: { asignaturas: [...alumno.asignaturas as ObjectId[], new ObjectId(args.asignaturaId)] } },
                { returnDocument: "after" }
            );

            // Actualizar la asignatura para agregar el alumno
            await collection.findOneAndUpdate(
                { _id: new ObjectId(args.asignaturaId) },
                { $set: { alumnos: [...asignatura.alumnos as ObjectId[],new ObjectId(args.alumnoId)] } },
                { returnDocument: "after" }
            );
        },
        desmatricularAlumno: async (_:unknown,  args: { alumnoId: string, asignaturaId: string}) => {
            const collection = getAsignaturasCollection();
            const collection2 = getAlumnosCollection();

            const alumno = await collection2.findOne({ _id: new ObjectId(args.alumnoId) });
            if (!alumno) {
                throw new Error("El alumno no existe");
            }

            const asignatura = await collection.findOne({ _id: new ObjectId(args.asignaturaId) });
            if (!asignatura) {
                throw new Error("La asignatura no existe");
            }



            // Actualizar el alumno para agregar la asignatura
            await collection2.findOneAndUpdate(
                { _id: new ObjectId(args.alumnoId) },
                { $set: { asignaturas: alumno.asignaturas ? alumno.asignaturas.filter((x) => x!==args.asignaturaId) as ObjectId[] : []}},
                { returnDocument: "after" }
            );

            // Actualizar la asignatura para agregar el alumno
            await collection.findOneAndUpdate(
                { _id: new ObjectId(args.asignaturaId) },
                { $set: { alumnos: asignatura.alumnos ?asignatura.alumnos.filter((x) => x !== args.alumnoId) as ObjectId[] : []} },
                { returnDocument: "after" }
            );
        }
    },

    AlumnoT: {
        asignaturas: async (parent: PersonasT) => {
            const collection = getAsignaturasCollection();
            // hacer un find que en el filtro que el valor es igual al $in es lo mismo que hacer un for de findone y te lo devuelve todo en un array
            const actores= await collection.find({_id: {$in: parent.asignaturas as ObjectId[]}}).toArray();

            return actores;
        }
    },
    AsignaturaT: {
        alumnos: async (parent: ClasesT) => {
            const collection = getAlumnosCollection();
            // hacer un find que en el filtro que el valor es igual al $in es lo mismo que hacer un for de findone y te lo devuelve todo en un array
            const actores= await collection.find({_id: {$in: parent.alumnos as ObjectId[]}}).toArray();

            return actores;
        }
    }


}