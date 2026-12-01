import express, { Application, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app: Application = express();
const corsOptions = {
    origin: ["http://localhost:3000"],
    optionsSuccessStatus: 200,
}

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
// app.use(logger);

//-------------//
//  All Routes //
//-------------//
// app.use("/api/v1/users", userRoute);
// app.use("/api/v1/profiles", profileRoute);
// app.use("/api/v1/auth", authRoute);

app.get('/', (req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "This is root route",
        author: "EventHive",
    });
})

// Global Error Handling Middleware
// app.use(globalErrorHandler);



export default app;