const { faker } = require('@faker-js/faker');//requiring faker package
const mysql = require("mysql2"); //requiring mysql2 package
//helps in connecting node with SQL
require("dotenv").config();

const express= require("express");
const app= express();
const path = require("path");//help create file path

const methodOverride= require("method-override");//form does not accept Patch request so to convert get request into patch we use method override
app.use(methodOverride("_method"));

app.use(express.urlencoded({extended: true}));//to parse form data come from PATCH request

const { v4: uuidv4 } = require('uuid');

app.set("view engine", "ejs");//tells express.js to use ejs templates
app.set("views", path.join(__dirname,"/views"));//tells express to look inside views folder when you render

const connection = mysql.createConnection({//creating a connection between node and mysql
                                            //to build a connection
                                            //connection = object
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

//creating a connection between node and mysql
 //to build a connection
 //connection = object


//FAKE USER DATA IS CREATED
let getRandomUser= ()=> { // returns a random user object or fake data
  return [    // code from documentation
     faker.string.uuid(),
     faker.internet.username(),
     faker.internet.email(),
     faker.internet.password(),
  ];
}

//query = function
//Inserting new data
//let q="INSERT INTO user (id, username, email, password) VALUES ?";

//INSERT DATA OF 2 USERS
/* let users=[              
            ["123b", "new_userb", "abcb@gmail.com", "abcb"],
            ["123c", "new_userc", "abcc@gmail.com", "abcc"]
          ]; */
//inserting multiple values or data by creating array of arrays

//FAKE USER DATA IS INSERTED IN AN ARRAY. INSERT IN BULK
/* let data=[];
for(let i=1; i<=100;i++){
  data.push(getRandomUser()); //100 fake users data is inserted in data array
}
 */
//THIS WILL RUN DATABASE QUERIES IN THE SQL.
//Whenever the connection query finds some placeholder(?) in the query it will replace it with user array
/* try{
  connection.query(q ,[data], (err, result) => {  //This function runs queries in the database
  if(err) throw err;
  console.log(result); // result = array and there is objects inside array
  //console.log(result.length); //since result is an array we can determine its length
  //console.log(result[0]);
  });  // 100 fake user data is inserted in Database(SQL)
} catch(err){
  console.log(err);
}
connection.end(); //TO CLOSE CONNECTION  */

//ROUTE // HOME PAGE
app.get("/", (req, res) => { //connection.end() is not required because it gets automatically ended when this function gets completed
  let q= `SELECT count(*) FROM user`;
  try{
    connection.query(q ,(err, result) => {  //This function runs queries in the database
    if(err) throw err;
    let count=result[0]["count(*)"]; // result = array and there is objects inside array
    //console.log(result.length); //since result is an array we can determine its length
    //console.log(result[0]);
    res.render("home.ejs",{count});
    });  // 100 fake user data is inserted in Database(SQL)
  } catch(err){
  console.log(err);
  res.send("some error in DB");
  } 

});


//SHOW ROUTE
app.get("/user",(req,res) => {
  let q=`SELECT id, username, email FROM user`;
  try{
    connection.query(q ,(err, users) => {  //This function runs queries in the database
    if(err) throw err;
    res.render("showusers.ejs", {users}); //users contain the id, username and email of the users
    }); 
  }catch(err){
  console.log(err);
  res.send("some error in DB");
  } 
});


//EDIT ROUTE
app.get("/user/:id/edit", (req,res) => {
  let {id}= req.params;
  let q= `SELECT * FROM user WHERE id='${id}'`;
  try{
    connection.query(q ,(err, result) => {  //This function runs queries in the database
    if(err) throw err;
    let user= result[0];  //user is an object because result is an array of objects
    res.render("edit.ejs", {user});//Now the object is passed to ejs template edit.ejs
    }); 
  }catch(err){
  console.log(err);
  res.send("some error in DB");
  } 
});


//UPDATE ROUTE
app.patch("/user/:id", (req,res) => {
  let {id}= req.params;
  let q= `SELECT * FROM user WHERE id='${id}'`;
  let {password : formPass , username : newUsername} = req.body; 
  try{
    connection.query(q ,(err, result) => {  //This function runs queries in the database
    if(err) throw err;
    let user= result[0];  //user is an object because result is an array of objects
    if(formPass != user.password){
      res.send("Wrong password");
    }else{
      let q2=`UPDATE user SET username='${newUsername}' WHERE id='${id}'`;
      connection.query(q2 ,(err, result) => {  //This function runs queries in the database
      if(err) throw err;
      res.redirect("/user");
      });
    }
    });
  }catch(err){
  console.log(err);
  res.send("some error in DB");
  } 
});


app.get("/user/new", (req,res) => {
  res.render("newuser.ejs");
});

//ADDING NEW USER
app.post("/user", (req,res) => {
  let {username, email, password}= req.body;
  let id=uuidv4();
  let q = `INSERT INTO user (id, username, email, password) VALUES ('${id}','${username}','${email}','${password}') `;

  try{
    connection.query(q ,(err, result) => {  //This function runs queries in the database
    if(err) throw err;
    res.redirect("/user");
    }); 
  }catch(err){
  console.log(err);
  res.send("some error in DB");
  } 
});

app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];
      res.render("delete.ejs", { user });
    });
  } catch (err) {
    res.send("some error with DB");
  }
});

app.delete("/user/:id", (req, res) => {
  let { id } = req.params;
  let { password } = req.body;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];

      if (user.password != password) {
        res.send("WRONG Password entered!");
      } else {
        let q2 = `DELETE FROM user WHERE id='${id}'`; //Query to Delete
        connection.query(q2, (err, result) => {
          if (err) throw err;
          else {
            console.log(result);
            console.log("deleted!");
            res.redirect("/user");
          }
        });
      }
    });
  } catch (err) {
    res.send("some error with DB");
  }
});

//SERVER START
app.listen("8080", () => {
  console.log("Server is listening to port 8080");
});