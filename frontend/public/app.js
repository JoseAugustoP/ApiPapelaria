const form = document.querySelector("#materialForm");
const formStatus = document.querySelector("#formStatus");
const materialsBody = document.querySelector("#materialsBody");
const emptyState = document.querySelector("#emptyState");
const countLabel = document.querySelector("#countLabel");
const refreshButton = document.querySelector("#refreshButton");

const moneyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 2
});

function setStatus(message, type = "") {
  formStatus.textContent = message;
  formStatus.className = `status ${type}`.trim();
}

function renderMaterials(materials) {
  materialsBody.innerHTML = "";
  emptyState.hidden = materials.length > 0;
  countLabel.textContent = `${materials.length} material${materials.length === 1 ? "" : "is"} cadastrado${materials.length === 1 ? "" : "s"}`;

  for (const material of materials) {
    const row = document.createElement("tr");

    const nome = document.createElement("td");
    nome.textContent = material.nome;

    const descricao = document.createElement("td");
    descricao.className = "description-cell";
    descricao.textContent = material.descricao;

    const valor = document.createElement("td");
    valor.className = "price";
    valor.textContent = moneyFormatter.format(Number(material.valor || 0));

    const actions = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "danger-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Excluir";
    deleteButton.addEventListener("click", () => deleteMaterial(material.id, deleteButton));
    actions.append(deleteButton);

    row.append(nome, descricao, valor, actions);
    materialsBody.append(row);
  }
}

async function loadMaterials() {
  refreshButton.disabled = true;
  countLabel.textContent = "Carregando materiais...";

  try {
    const response = await fetch("/api/materiais");
    if (!response.ok) {
      throw new Error("Falha ao buscar materiais.");
    }

    const materials = await response.json();
    renderMaterials(materials);
  } catch (error) {
    materialsBody.innerHTML = "";
    emptyState.hidden = false;
    countLabel.textContent = "Nao foi possivel carregar.";
    emptyState.querySelector("strong").textContent = "API indisponivel";
    emptyState.querySelector("span").textContent = "Confira se o Flask esta rodando em localhost:5000.";
  } finally {
    refreshButton.disabled = false;
  }
}

async function createMaterial(event) {
  event.preventDefault();
  const submitButton = form.querySelector("button[type='submit']");
  const formData = new FormData(form);

  const payload = {
    nome: formData.get("nome").trim(),
    descricao: formData.get("descricao").trim(),
    valor: Number(formData.get("valor"))
  };

  submitButton.disabled = true;
  setStatus("Salvando...");

  try {
    const response = await fetch("/api/materiais", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error("Falha ao cadastrar material.");
    }

    form.reset();
    setStatus("Material cadastrado.", "success");
    await loadMaterials();
  } catch (error) {
    setStatus("Nao foi possivel cadastrar. Verifique a API.", "error");
  } finally {
    submitButton.disabled = false;
  }
}

async function deleteMaterial(id, button) {
  button.disabled = true;
  button.textContent = "...";

  try {
    const response = await fetch(`/api/materiais/${id}`, { method: "DELETE" });
    if (!response.ok) {
      throw new Error("Falha ao excluir material.");
    }

    await loadMaterials();
  } catch (error) {
    button.disabled = false;
    button.textContent = "Excluir";
    setStatus("Nao foi possivel excluir. Verifique a API.", "error");
  }
}

form.addEventListener("submit", createMaterial);
refreshButton.addEventListener("click", loadMaterials);
loadMaterials();
