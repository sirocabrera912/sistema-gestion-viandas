// repositorios/repositorioUsuario.js
import RepositorioBase from './repositorioBase.js';
import Usuario from '../modelos/usuario.js';

class RepositorioUsuario extends RepositorioBase {
  constructor() {
    super(Usuario);
  }

  //Busca un usuario activo por su dirección de correo electrónico.
  async obtenerPorEmail(email) {
    return await this.modelo.findOne({
      where: { email, activo: true }
    });
  }

  //Busca un usuario por su dirección de correo electrónico, sin importar si está activo o no (útil para validaciones de registro).
  async obtenerCualquieraPorEmail(email) {
    return await this.modelo.findOne({
      where: { email }
    });
  }

  //Busca un usuario por su nombre identificador único (username/usuario).
  async obtenerPorUsername(username) {
    return await this.modelo.findOne({
      where: { usuario: username }
    });
  }
}

export default new RepositorioUsuario();