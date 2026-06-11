import Menu from '../../models/menu.js';

export async function inicializarMenus() {
  console.log('⏳ Creando menús de prueba...');

  const menus = await Menu.bulkCreate([
    {
      nombre: 'Milanesa con ensalada',
      descripcion: 'Milanesa de pollo con guarnición de ensalada mixta',
      fecha: '2026-06-18',
      tipo: 'clasico',
      precio: 4500.00,
      cupoDiario: 80,
      activo: true
    },
    {
      nombre: 'Wok de vegetales',
      descripcion: 'Salteado de vegetales de estación con fideos de arroz',
      fecha: '2026-06-18',
      tipo: 'vegetariano',
      precio: 4200.00,
      cupoDiario: 50,
      activo: true
    },
    {
      nombre: 'Pastel de calabaza y lentejas',
      descripcion: 'Puré de calabaza gratinado con relleno de lentejas y cebolla',
      fecha: '2026-06-19',
      tipo: 'vegano',
      precio: 4000.00,
      cupoDiario: 40,
      activo: true
    },
    {
      nombre: 'Pastas libres de gluten',
      descripcion: 'Penne rigate sin TACC con salsa pomodoro natural',
      fecha: '2026-06-19',
      tipo: 'sin_tacc',
      precio: 4800.00,
      cupoDiario: 30,
      activo: true
    },
    {
      nombre: 'Pollo al horno con papas',
      descripcion: 'Muslo de pollo dorado acompañado de papas rústicas',
      fecha: '2026-06-20',
      tipo: 'clasico',
      precio: 4600.00,
      cupoDiario: 100,
      activo: true
    },
    {
      nombre: 'Hamburguesa de garbanzos',
      descripcion: 'Medallón de garbanzos en pan integral con aderezos caseros',
      fecha: '2026-06-20',
      tipo: 'vegetariano',
      precio: 3900.00,
      cupoDiario: 60,
      activo: false // Inactivo para pruebas
    }
  ], { returning: true });

  console.log(`✔ ${menus.length} menús creados con éxito.`);
  return menus; // Retorna el arreglo de menús con sus IDs generados
}