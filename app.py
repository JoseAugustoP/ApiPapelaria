from flask import Flask, jsonify, request
from flask_migrate import Migrate
from sqlalchemy import UUID
from db import db
from models.materiais import Material

app = Flask(__name__)

app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://postgres:postgres@localhost:5432/materiais'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)
migrate = Migrate(app, db)

@app.route("/materiais", methods=['POST'])
def add_materiais():
    data = request.get_json()
    NovoMaterial = Material(nome=data['nome'], descricao=data['descricao'], valor=data['valor'])
    db.session.add(NovoMaterial)
    db.session.commit()
    return jsonify ({'message' : 'Livro inserido com sucesso!!'})

@app.route("/materiais", methods=['GET'])
def listar_materiais():
    TodosMateriais = Material.query.all()
    return jsonify ([Material.as_dict() for Material in TodosMateriais])
    
@app.route("/materiais/<uuid:Material_id>", methods=["GET"])
def pegar_livro(Material_id):
    Material = Material.query.get_or_404(Material_id)
    return jsonify(Material.as_dict())
    
@app.route("/materiais/<uuid:Material_id>", methods=["GET"])
def atualizar_livro(Material_id):
    Material = Material.query.get_or_404(Material_id)
    data = request.get_json()
    for key, value in data.items():
        setattr(Material, key, value)
    db.session.commit()
    return jsonify ({'message' : 'Material atualizado com sucesso'})

@app.route("/materiais/<uuid:Material_id>", methods=["DELETE"])
def delete(Material_id):
    Material = Material.query.get_or_404(Material_id)
    db.session.delete(Material)
    db.session.commit()
    return jsonify({'message' : 'Material deletado com sucesso'})
    
if __name__ == '__main__':
    app.run(debug=True, port=8080, host='0.0.0.0')

