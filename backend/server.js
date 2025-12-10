const express =require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());

app.listen(3000,()=>{
    console.log("serveur demarré sur le port 3000 ");
});

app.get("/", (req, res) => {
  res.send("Hello depuis le serveur  zero !");
});
 
app.use(express.json());

app.get("/tasks",(req,res) => {
fs.readFile("data.json","utf8", (err,data)=>{
    if (err) throw err;
    /*console.log(data);*/
    const tasks = JSON.parse(data);
    res.json(tasks);

})

});

app.post("/tasks",(req,res) => {

    fs.readFile("data.json","utf8",(err,data) => {
        if (err) {
            return res.status(500).send("Erreur de lecture de tache");
        }

        let tasks = [];
        if (data) {
            try {
                tasks = JSON.parse(data);
            } catch (e) {
                return res.status(500).send("Erreur de parsing ")
            }
        }
        const newTask = req.body;
        tasks.push(newTask);
    
        
        fs.writeFile("data.json", JSON.stringify(tasks, null, 2), (err) => {
            if (err) {
                return res.status(500).send("Erreur lors de l'écriture des tâches");
            }
            res.status(201).json(newTask);
        });

        

    });

});

app.delete("/tasks/:id",(req,res)=>{
     const taskId = req.params.id;

    fs.readFile("data.json", "utf8", (err, data) => {
        if (err) return res.status(500).send("Erreur lecture fichier");

        let tasks = JSON.parse(data);
        const newTasks = tasks.filter(task => task.id !== taskId);

        fs.writeFile("data.json", JSON.stringify(newTasks, null, 2), (err) => {
            if (err) return res.status(500).send("Erreur écriture fichier");
            res.status(200).send({ message: "Tâche supprimée", id: taskId });
        });
    });
});

app.put("/tasks/:id", (req, res) => {
    const taskId = req.params.id;
    const updatedData = req.body; // Contient le nouveau titre

    fs.readFile("data.json", "utf8", (err, data) => {
        if (err) return res.status(500).send("Erreur lecture fichier");

        let tasks = JSON.parse(data);
        let taskFound = false;

        // Met à jour la tâche correspondante
        tasks = tasks.map(task => {
            if (task.id === taskId) {
                taskFound = true;
                return { ...task, ...updatedData }; // Merge l'ancien avec le nouveau
            }
            return task;
        });

        if (!taskFound) {
            return res.status(404).send({ message: "Tâche non trouvée" });
        }

        fs.writeFile("data.json", JSON.stringify(tasks, null, 2), (err) => {
            if (err) return res.status(500).send("Erreur écriture fichier");
            res.status(200).json({ message: "Tâche modifiée", id: taskId, updatedTask: updatedData });
        });
    });
});




