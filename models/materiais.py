from sqlalchemy.dialects.postgresql import UUID, TEXT, INTEGER
from sqlalchemy import func
from db import db

class Material(db.Model):
    __tablename__ = 'material'
    id = db.Column(UUID(as_uuid=True), primary_key=True, default=func.uuid_generate_v4())
    nome = db.Column(db.String(250), nullable=False)
    descricao = db.Column(TEXT(), nullable=False)
    valor = db.Column(db.Integer(), nullable=False)


    def as_dict(self):
        return {
        'id': str(self.id),
        'nome' : self.nome,
        'descricao' : self.descricao,
        'valor' : self.valor
        }
