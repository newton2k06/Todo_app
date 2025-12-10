const input = document.getElementById("NewTache");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("taskList");
const progressBar = document.getElementById("progress");
const darkModeToggle = document.getElementById("darkModeToggle");

let draggedItem = null;

// Ajouter une tâche
async function ajouterTache() {
  if (input.value.trim() === "") return;

  const newTask = { id: Date.now().toString(), title: input.value };

  try {
    const response = await fetch("http://localhost:3000/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTask),
    });

    if (!response.ok) throw new Error("Erreur lors de l'ajout");

    const savedTask = await response.json();
    afficherTache(savedTask);
    input.value = "";
    updateProgress();
  } catch (error) {
    console.error("Erreur dans ajouterTache :", error);
  }
}

addBtn.addEventListener("click", ajouterTache);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") ajouterTache();
});

// Récupérer les tâches existantes
async function getData() {
  try {
    const response = await fetch("http://localhost:3000/tasks");
    if (!response.ok) throw new Error("Erreur HTTP");

    const data = await response.json();
    data.forEach(afficherTache);
    updateProgress();
  } catch (error) {
    console.error("Erreur dans getData :", error);
  }
}

// Afficher une tâche avec animations et drag
function afficherTache(task) {
  const li = document.createElement("li");
  li.draggable = true;
  li.dataset.id = task.id;

  const span = document.createElement("span");
  span.textContent = task.title;

  const buttonMod = document.createElement("button");
  buttonMod.textContent = "✏️";

  const buttonSup = document.createElement("button");
  buttonSup.textContent = "🗑️";

  li.appendChild(span);
  li.appendChild(buttonMod);
  li.appendChild(buttonSup);
  list.appendChild(li);

  li.addEventListener("click", (e) => {
    if (e.target === buttonMod || e.target === buttonSup) return;
    li.classList.toggle("done");
    updateProgress();
  });

  // Modifier
  buttonMod.addEventListener("click", () => {
    li.replaceChildren();
    const inputEdit = document.createElement("input");
    inputEdit.value = task.title;

    const buttonSav = document.createElement("button");
    buttonSav.textContent = "💾";
    const buttonAnu = document.createElement("button");
    buttonAnu.textContent = "❌";

    li.appendChild(inputEdit);
    li.appendChild(buttonSav);
    li.appendChild(buttonAnu);

    buttonSav.addEventListener("click", async () => {
      const newTitle = inputEdit.value.trim();
      if (newTitle === "") return;

      const updateTask = { id: li.dataset.id, title: newTitle };

      try {
        const response = await fetch(`http://localhost:3000/tasks/${li.dataset.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updateTask),
        });

        if (!response.ok) throw new Error("Erreur modification");
        task.title = newTitle;

        li.replaceChildren(span, buttonMod, buttonSup);
        span.textContent = newTitle;
      } catch (error) {
        console.error(error);
      }
    });

    buttonAnu.addEventListener("click", () => {
      li.replaceChildren(span, buttonMod, buttonSup);
    });
  });

  // Supprimer
  buttonSup.addEventListener("click", async () => {
    try {
      const response = await fetch(`http://localhost:3000/tasks/${li.dataset.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Erreur suppression");

      list.removeChild(li);
      updateProgress();
    } catch (error) {
      console.error(error);
    }
  });

  // Drag & Drop
  li.addEventListener("dragstart", () => draggedItem = li);
  li.addEventListener("dragover", (e) => e.preventDefault());
  li.addEventListener("drop", () => {
    if (draggedItem !== li) {
      list.insertBefore(draggedItem, li);
    }
  });
}

// Progression
function updateProgress() {
  const total = list.children.length;
  const done = document.querySelectorAll(".done").length;
  const percent = total === 0 ? 0 : (done / total) * 100;
  progressBar.style.width = `${percent}%`;
}

// Dark Mode
darkModeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

getData();
