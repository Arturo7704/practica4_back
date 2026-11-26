import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import {typeDefs} from "./schema";
import {resolvers} from "./resolvers";
import { connectDB } from "./config/db";

const server = new ApolloServer({
    typeDefs,
    resolvers
});

const startServer = async () => {

    await connectDB();

    
    // const { }
    const  {url}  = await startStandaloneServer(server, {
        listen: {port: 3000}
    })
    console.log(`Servidor funcionando en ${url}`);
};

startServer();