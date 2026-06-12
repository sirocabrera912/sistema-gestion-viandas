export default class RepositorioBase {
  constructor(modelo) {
    if (new.target === RepositorioBase) {
      throw new TypeError("No se puede instanciar la clase abstracta RepositorioBase directamente.");
    }
    this.modelo = modelo;
  }

  //Obtiene una lista paginada y filtrada de registros.
  async obtenerTodos({ pagina = 1, limite = 10, where = {}, include = [], order = [] } = {}) {
    const offset = (pagina - 1) * limite;
    return await this.modelo.findAndCountAll({
      limit: limite,
      offset: offset,
      where,
      include,
      order
    });
  }

  //Recupera un registro por su clave primaria.
  async obtenerPorId(id, { include = [], transaction } = {}) {
    return await this.modelo.findByPk(id, { include, transaction });
  }

  //Registra una nueva entidad en la base de datos.
  async crear(datos, { transaction } = {}) {
    return await this.modelo.create(datos, { transaction });
  }

  //Actualiza un registro existente de forma parcial o total.
  async actualizar(id, datos, { transaction } = {}) {
    const instancia = await this.modelo.findByPk(id);
    if (!instancia) {
      return null;
    }
    return await instancia.update(datos, { transaction });
  }

  //Remueve físicamente un registro por su identificador.
  async eliminar(id, { transaction } = {}) {
    const instancia = await this.modelo.findByPk(id);
    if (!instancia) {
      return false;
    }
    await instancia.destroy({ transaction });
    return true;
  }

  //Cuenta la cantidad de filas que cumplen un criterio.
  async contar(where = {}) {
    return await this.modelo.count({ where });
  }
}