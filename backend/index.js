require('events').EventEmitter.defaultMaxListeners = 20;
const express = require("express");
const app = express();
const mongoose = require("mongoose");
require("dotenv").config();
const cors = require("cors");
const AuthRoutes = require("./Routes/AuthRoutes");
const CourseRoutes = require("./Routes/CourseRoutes");
const UnitRoutes = require("./Routes/UnitRoutes");
const UserRoutes = require("./Routes/UserRoutes");
const Resultroutes= require("./Routes/ResultRoutes");
const unitRegRoutes= require("./Routes/unitRegRoutes");
//const stripeRoute = require("./Routes/Stripe");
//const mpesa = require("./Routes/mpesa");
const { notFound, errorHandler } = require("./ErrorMiddleware");
const path = require("path");
const db = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use("/api/auth", AuthRoutes);
app.use("/api/users", UserRoutes);
app.use("/api/units", UnitRoutes);
app.use("/api/courses", CourseRoutes);
app.use("/api/results", Resultroutes);
app.use("/api/unitregistration", unitRegRoutes);
//app.use("/api/checkout", stripeRoute);
//app.use("/api/mpesa", mpesa);
app.use((err, req, res, next) => {
  if (err.code === 11000) {
    return res.status(400).json({
      message: "Course with this name already exists",
    });
  }

  res.status(res.statusCode || 500).json({
    message: err.message,
  });
});

//-------------------------deployment setup
const __dirname2 = path.resolve();

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname2, "/clientside/build")));

  app.get("*", (req, res) =>
    res.sendFile(path.resolve(__dirname2, "clientside", "build", "index.html"))
  );
} else {
  console.log("API is running successfully..");
}
//-------------------------deployment setup
app.use(notFound);
app.use(errorHandler);
db().then(() => {
  app.listen(process.env.PORT || 5000, () => {
    console.log("Backend server is running!");
  });
});

/*
const io = require("socket.io")(server, {
  pingTimeout: 60000,
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "OPTIONS"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("Connected to socket.io");
  socket.on("setup", (userData) => {
    socket.join(userData._id);
    socket.emit("user connected");
    console.log("user setup is working");
  });

  socket.on("new order", (newOrder) => {
    console.log("a new order has been made");

    if ((userArr.length = 0)) {
      console.log("users not defined");
      return;
    }
    userArr.forEach((user) => {
      if (user._id == newOrder.UserId) return;
      else {
        socket.to(user._id).emit("new Order", newOrder);
        console.log("notification emitted");
      }
    });
  });

  socket.off("setup", () => {
    console.log("USER DISCONNECTED");
    socket.leave(userData._id);
  });
});*/
