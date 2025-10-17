import { KPIMetric, KPIChartData } from '@/api/api_im_outh/addons';

interface MedicoSummary {
    medico: string;
    especialidad: string;
    pacientes: { LY?: number; Actual: number; Variacion?: number; VariacionP?: number | null };
    facturacion: { LY?: number; Actual: number; Variacion?: number; VariacionP?: number | null };
    cheque: { LY?: number; Actual: number; Variacion?: number; VariacionP?: number | null };
}

export interface KpisMockResult {
    metrics: Record<string, KPIMetric>;
    historicoFacturacionMensual: KPIChartData;
    proyeccionPacientes: KPIChartData; 
    historicoPacientes: KPIChartData; 
    facturacionVsPromotores: KPIChartData;  
    rendimientoRegion: KPIChartData;
    distribucionFacturacion: KPIChartData;
    distribucionPacientes: KPIChartData;
    promotoresResumen: any[];
    clientesResumen: any[];
    especialidadesResumen: any[];
    medicosResumen: MedicoSummary[];
}

const facturacionBase = [
    { name: 'Ene', valor: 4000 }, { name: 'Feb', valor: 5500 }, { name: 'Mar', valor: 7000 }, 
    { name: 'Abr', valor: 6500 }, { name: 'May', valor: 7800 }, { name: 'Jun', valor: 9200 }, 
    { name: 'Jul', valor: 10500 }, { name: 'Ago', valor: 11000 }, { name: 'Sep', valor: 12500 }, 
    { name: 'Oct', valor: 13500 }, { name: 'Nov', valor: 14000 }, { name: 'Dic', valor: 15000 }
];

const pacientesBase = [
    { name: 'Ene', pacientes: 150, cheque: 250, promotores: 3 }, 
    { name: 'Feb', pacientes: 180, cheque: 270, promotores: 4 }, 
    { name: 'Mar', pacientes: 200, cheque: 280, promotores: 4 }, 
    { name: 'Abr', pacientes: 220, cheque: 290, promotores: 5 }, 
    { name: 'May', pacientes: 250, cheque: 300, promotores: 5 }, 
    { name: 'Jun', pacientes: 280, cheque: 310, promotores: 6 }, 
    { name: 'Jul', pacientes: 310, cheque: 320, promotores: 6 }, 
    { name: 'Ago', pacientes: 350, cheque: 330, promotores: 7 }, 
    { name: 'Sep', pacientes: 380, cheque: 340, promotores: 7 }, 
    { name: 'Oct', pacientes: 400, cheque: 350, promotores: 8 }, 
    { name: 'Nov', pacientes: 420, cheque: 360, promotores: 8 }, 
    { name: 'Dic', pacientes: 450, cheque: 370, promotores: 9 }
];

const UNIFIED_TIME_SERIES_DATA = facturacionBase.map((f, index) => {
    const p = pacientesBase[index];
    const isPastOrCurrent = index <= 6;

    const proyeccionFacturacion = isPastOrCurrent ? f.valor : Math.round(f.valor * 1.2 * (1 + Math.random() * 0.1));
    const proyeccionPacientes = isPastOrCurrent ? p.pacientes : Math.round(p.pacientes * 1.15 * (1 + Math.random() * 0.1));

    return {
        name: f.name,
        facturacion: f.valor,
        pacientes: p.pacientes,
        chequePromedio: p.cheque,
        promotoresActivos: p.promotores,
        facturacionTarget: proyeccionFacturacion,
        pacientesTarget: proyeccionPacientes,
    };
});

const MOCK_KPIS_DATA: KpisMockResult = {
    metrics: {
        totalVentas: { value: 125000, trend: 15, icon: 'DollarSign', label: 'Ventas Totales' },
        nuevosClientes: { value: 45, trend: 8, icon: 'Users', label: 'Nuevos Clientes' },
        chequePromedio: { value: 280, trend: -5, icon: 'Receipt', label: 'Cheque Promedio' },
        tasaConversion: { value: 7.2, trend: 2, icon: 'Target', label: 'Tasa Conversión' },
    },
    historicoFacturacionMensual: {
        label: 'Histórico de Facturación Mensual',
        data: [{ name: 'Ene', valor: 4000 }, { name: 'Feb', valor: 3000 }, { name: 'Mar', valor: 2000 }, { name: 'Abr', valor: 2780 }, { name: 'May', valor: 1890 }, { name: 'Jun', valor: 2390 }, { name: 'Jul', valor: 3490 }],
    },
    proyeccionPacientes: {
        label: 'Proyección de Volumen de Pacientes (Trimestral)',
        data: [{ name: 'Q1', actual: 400, target: 500 }, { name: 'Q2', actual: 450, target: 550 }, { name: 'Q3', actual: 600, target: 650 }, { name: 'Q4', actual: 550, target: 700 }],
    },
    historicoPacientes: {
        label: 'Histórico de Pacientes y Cheque Promedio (PDS)',
        data: [
            { name: 'Ene', pacientes: 150, cheque: 250 }, 
            { name: 'Feb', pacientes: 180, cheque: 270 }, 
            { name: 'Mar', pacientes: 160, cheque: 280 }, 
            { name: 'Abr', pacientes: 200, cheque: 290 }, 
            { name: 'May', pacientes: 220, cheque: 300 }
        ],
    },
    facturacionVsPromotores: {
        label: 'Facturación Total vs Promotores Activos',
        data: [
            { name: 'Ene', facturacion: 4000, promotores: 3 }, 
            { name: 'Feb', facturacion: 3000, promotores: 4 }, 
            { name: 'Mar', facturacion: 2000, promotores: 3 }, 
            { name: 'Abr', facturacion: 2780, promotores: 5 }, 
            { name: 'May', facturacion: 1890, promotores: 4 }
        ],
    },
    rendimientoRegion: {
        label: 'Rendimiento por Hospital',
        data: [
            { name: 'Hospital 1', facturacion: 85000, pacientes: 420 }, 
            { name: 'Hospital 2', facturacion: 120000, pacientes: 650 }, 
            { name: 'Hospital 3', facturacion: 95000, pacientes: 510 },
            { name: 'Hospital 4', facturacion: 150000, pacientes: 700 },
            { name: 'Hospital 5', facturacion: 60000, pacientes: 350 },
        ],
    },
    distribucionFacturacion: {
        label: 'Pacientes por especialidad',
        data: [{ name: 'Urologia', value: 400, color: '#3B82F6' }, { name: 'Cardiologia', value: 300, color: '#F59E0B' }, { name: 'Cirugia General', value: 300, color: '#10B981' }],
    },
    distribucionPacientes: {
        label: 'Pacientes por origen comercial',
        data: [{ name: 'Axxa', value: 60, color: '#3B82F6' }, { name: 'GNP Seguros', value: 40, color: '#EF4444' }],
    },
    promotoresResumen: [
        { promotor: 'VIMED', pacientes: { LY: 1265, Actual: 1333, Variacion: 68, VariacionP: 0.054 }, facturacion: { LY: 100558, Actual: 134364, Variacion: 33807, VariacionP: 0.336 }, cheque: { LY: 79492, Actual: 100799, Variacion: 21306, VariacionP: 0.268 } },
        { promotor: 'ARSAM', pacientes: { LY: 0, Actual: 794, Variacion: 794, VariacionP: null }, facturacion: { LY: 0, Actual: 44700, Variacion: 44700, VariacionP: null }, cheque: { LY: 0, Actual: 56399, Variacion: null, VariacionP: null } },
        { promotor: 'INSERCOM', pacientes: { LY: 466, Actual: 515, Variacion: 49, VariacionP: 0.105 }, facturacion: { LY: 44540, Actual: 55150, Variacion: 10610, VariacionP: 0.238 }, cheque: { LY: 95579, Actual: 107088, Variacion: 11509, VariacionP: 0.120 } },
        { promotor: 'AGUILA', pacientes: { LY: 0, Actual: 510, Variacion: 510, VariacionP: null }, facturacion: { LY: 0, Actual: 17660, Variacion: 17660, VariacionP: null }, cheque: { LY: 0, Actual: 34627, Variacion: null, VariacionP: null } },
        { promotor: 'GRUPO A MEDICAL', pacientes: { LY: 624, Actual: 157, Variacion: -467, VariacionP: -0.748 }, facturacion: { LY: 59249, Actual: 16657, Variacion: -42592, VariacionP: -0.719 }, cheque: { LY: 94951, Actual: 107455, Variacion: 12504, VariacionP: 0.132 } },
        { promotor: 'SUSAN ALEMAN', pacientes: { LY: 0, Actual: 137, Variacion: 137, VariacionP: null }, facturacion: { LY: 0, Actual: 10030, Variacion: 10030, VariacionP: null }, cheque: { LY: 0, Actual: 73209, Variacion: null, VariacionP: null } },
        { promotor: 'ZOLA', pacientes: { LY: 159, Actual: 136, Variacion: -23, VariacionP: -0.145 }, facturacion: { LY: 13717, Actual: 17404, Variacion: 3687, VariacionP: 0.269 }, cheque: { LY: 86272, Actual: 127971, Variacion: 41699, VariacionP: 0.483 } },
        { promotor: 'NORMA LIRA', pacientes: { LY: 3, Actual: 117, Variacion: 114, VariacionP: 38.000 }, facturacion: { LY: 433, Actual: 13045, Variacion: 12612, VariacionP: 29.119 }, cheque: { LY: 144277, Actual: 111495, Variacion: -32781, VariacionP: -0.227 } },
        { promotor: 'JACQUELINE GONZALEZ', pacientes: { LY: 219, Actual: 110, Variacion: -109, VariacionP: -0.498 }, facturacion: { LY: 16672, Actual: 7734, Variacion: -8937, VariacionP: -0.536 }, cheque: { LY: 75892, Actual: 72531, Variacion: -3361, VariacionP: -0.044 } },
        { promotor: 'STARGARMAN', pacientes: { LY: 0, Actual: 86, Variacion: 86, VariacionP: null }, facturacion: { LY: 0, Actual: 8231, Variacion: 8231, VariacionP: null }, cheque: { LY: 0, Actual: 95709, Variacion: null, VariacionP: null } },
        { promotor: 'MEDEXP', pacientes: { LY: 10, Actual: 40, Variacion: 30, VariacionP: 3.000 }, facturacion: { LY: 743, Actual: 3430, Variacion: 2686, VariacionP: 3.613 }, cheque: { LY: 74346, Actual: 85741, Variacion: 11396, VariacionP: 0.153 } },
        { promotor: 'HEALTH CONNECTION', pacientes: { LY: 0, Actual: 38, Variacion: 38, VariacionP: null }, facturacion: { LY: 0, Actual: 5653, Variacion: 5653, VariacionP: null }, cheque: { LY: 0, Actual: 148766, Variacion: null, VariacionP: null } },
        { promotor: 'FANNY RUGERIO', pacientes: { LY: 31, Actual: 27, Variacion: -4, VariacionP: -0.129 }, facturacion: { LY: 3843, Actual: 2103, Variacion: -1740, VariacionP: -0.453 }, cheque: { LY: 123969, Actual: 77896, Variacion: -46073, VariacionP: -0.372 } },
        { promotor: 'GESEMED', pacientes: { LY: 18, Actual: 24, Variacion: 6, VariacionP: 0.333 }, facturacion: { LY: 3312, Actual: 4625, Variacion: 1313, VariacionP: 0.396 }, cheque: { LY: 184032, Actual: 192708, Variacion: 8677, VariacionP: 0.047 } },
        { promotor: 'JENNY LOPEZ', pacientes: { LY: 84, Actual: 15, Variacion: -69, VariacionP: -0.821 }, facturacion: { LY: 5060, Actual: 1090, Variacion: -3970, VariacionP: -0.785 }, cheque: { LY: 60235, Actual: 72637, Variacion: 12402, VariacionP: 0.206 } },
        { promotor: 'EDER PEREDO', pacientes: { LY: 120, Actual: 14, Variacion: -106, VariacionP: -0.883 }, facturacion: { LY: 7777, Actual: 1093, Variacion: -6683, VariacionP: -0.859 }, cheque: { LY: 64806, Actual: 78094, Variacion: 13288, VariacionP: 0.205 } },
        { promotor: 'NOE DIAZ', pacientes: { LY: 52, Actual: 14, Variacion: -38, VariacionP: -0.731 }, facturacion: { LY: 3826, Actual: 1701, Variacion: -2125, VariacionP: -0.555 }, cheque: { LY: 73582, Actual: 121490, Variacion: 47908, VariacionP: 0.651 } },
        { promotor: 'MEDIGROUP', pacientes: { LY: 99, Actual: 13, Variacion: -86, VariacionP: -0.869 }, facturacion: { LY: 14127, Actual: 2513, Variacion: -11614, VariacionP: -0.822 }, cheque: { LY: 142702, Actual: 193333, Variacion: 50632, VariacionP: 0.355 } },
        { promotor: 'KASHMIR', pacientes: { LY: 3, Actual: 11, Variacion: 8, VariacionP: 2.667 }, facturacion: { LY: 440, Actual: 990, Variacion: 550, VariacionP: 1.250 }, cheque: { LY: 146732, Actual: 90067, Variacion: -56665, VariacionP: -0.386 } },
        { promotor: 'GLOBAL RED', pacientes: { LY: 8, Actual: 8, Variacion: 0, VariacionP: 0.000 }, facturacion: { LY: 494, Actual: 602, Variacion: 109, VariacionP: 0.221 }, cheque: { LY: 61745, Actual: 75299, Variacion: 13554, VariacionP: 0.220 } },
        { promotor: 'CORPORATIVE PLUS', pacientes: { LY: 2, Actual: 8, Variacion: 6, VariacionP: 3.000 }, facturacion: { LY: 0, Actual: 576, Variacion: 576, VariacionP: null }, cheque: { LY: 0, Actual: 72031, Variacion: null, VariacionP: null } },
        { promotor: 'MS ASESORES', pacientes: { LY: 29, Actual: 7, Variacion: -22, VariacionP: -0.759 }, facturacion: { LY: 2163, Actual: 626, Variacion: -1537, VariacionP: -0.711 }, cheque: { LY: 74588, Actual: 89233, Variacion: 14645, VariacionP: 0.196 } },
        { promotor: 'FAG SALUD', pacientes: { LY: 32, Actual: 6, Variacion: -26, VariacionP: -0.813 }, facturacion: { LY: 2515, Actual: 1630, Variacion: -885, VariacionP: -0.352 }, cheque: { LY: 78582, Actual: 271642, Variacion: 193060, VariacionP: 2.457 } },
        { promotor: 'MEDICASS', pacientes: { LY: 5, Actual: 6, Variacion: 1, VariacionP: 0.200 }, facturacion: { LY: 516, Actual: 505, Variacion: -11, VariacionP: -0.021 }, cheque: { LY: 103275, Actual: 84242, Variacion: -19033, VariacionP: -0.184 } },
        { promotor: 'SALUD GLOBAL ASG', pacientes: { LY: 94, Actual: 4, Variacion: -90, VariacionP: -0.957 }, facturacion: { LY: 9132, Actual: 732, Variacion: -8400, VariacionP: -0.920 }, cheque: { LY: 97152, Actual: 183043, Variacion: 85891, VariacionP: 0.884 } },
        { promotor: 'MEDICAL SERVICE TIME', pacientes: { LY: 30, Actual: 4, Variacion: -26, VariacionP: -0.867 }, facturacion: { LY: 3055, Actual: 544, Variacion: -2511, VariacionP: -0.822 }, cheque: { LY: 101854, Actual: 136146, Variacion: 34292, VariacionP: 0.337 } },
        { promotor: 'CAMP MEDICAL', pacientes: { LY: 94, Actual: 2, Variacion: -92, VariacionP: -0.979 }, facturacion: { LY: 8685, Actual: 72, Variacion: -8613, VariacionP: -0.992 }, cheque: { LY: 92395, Actual: 35926, Variacion: -56469, VariacionP: -0.611 } },
        { promotor: 'GRUPO AB', pacientes: { LY: 52, Actual: 1, Variacion: -51, VariacionP: -0.981 }, facturacion: { LY: 3435, Actual: 53, Variacion: -3382, VariacionP: -0.985 }, cheque: { LY: 66059, Actual: 52980, Variacion: -13079, VariacionP: -0.198 } },
        { promotor: 'HEALTH SERVICE', pacientes: { LY: 30, Actual: 1, Variacion: -29, VariacionP: -0.967 }, facturacion: { LY: 0, Actual: 305, Variacion: 305, VariacionP: null }, cheque: { LY: 0, Actual: 304916, Variacion: null, VariacionP: null } },
        { promotor: 'JOSE M. VARGAS DURAN', pacientes: { LY: 30, Actual: 1, Variacion: -29, VariacionP: -0.967 }, facturacion: { LY: 3590, Actual: 204, Variacion: -3386, VariacionP: -0.943 }, cheque: { LY: 119660, Actual: 204260, Variacion: 84600, VariacionP: 0.707 } },
        { promotor: 'AMIGI ALLIANZA MEDICA AC', pacientes: { LY: 4, Actual: 0, Variacion: -4, VariacionP: -1.000 }, facturacion: { LY: 6, Actual: 0, Variacion: -6, VariacionP: -1.000 }, cheque: { LY: 1627, Actual: 0, Variacion: -1627, VariacionP: -1.000 } },
        { promotor: 'CONTRICITY', pacientes: { LY: 11, Actual: 0, Variacion: -11, VariacionP: -1.000 }, facturacion: { LY: 1142, Actual: 0, Variacion: -1142, VariacionP: -1.000 }, cheque: { LY: 103810, Actual: 0, Variacion: -103810, VariacionP: -1.000 } }
    ],
    clientesResumen: [
        { cliente: 'METLIFE', nombre: 'METLIFE MEXICO SA DE C.V.', pacientes: { LY: 1283, Actual: 1450, Variacion: 167, VariacionP: 0.130 }, facturacion: { LY: 114493, Actual: 130204, Variacion: 15711, VariacionP: 0.137 }, cheque: { LY: 89238, Actual: 90003, Variacion: 765, VariacionP: 0.009 } },
        { cliente: 'GNP', nombre: 'GRUPO NACIONAL PROVINCIAL, S.A.B.', pacientes: { LY: 967, Actual: 715, Variacion: -252, VariacionP: -0.261 }, facturacion: { LY: 84619, Actual: 68281, Variacion: -16338, VariacionP: -0.193 }, cheque: { LY: 87506, Actual: 95498, Variacion: 7992, VariacionP: 0.091 } },
        { cliente: 'AXA', nombre: 'AXA SEGUROS S.A. DE C.V.', pacientes: { LY: 358, Actual: 455, Variacion: 97, VariacionP: 0.271 }, facturacion: { LY: 35048, Actual: 40614, Variacion: 5567, VariacionP: 0.159 }, cheque: { LY: 97898, Actual: 89262, Variacion: -8636, VariacionP: -0.088 } },
        { cliente: 'BANORTE', nombre: 'SEGUROS BANORTE S.A. DE C.V.', pacientes: { LY: 415, Actual: 402, Variacion: -13, VariacionP: -0.031 }, facturacion: { LY: 34895, Actual: 38517, Variacion: 3622, VariacionP: 0.104 }, cheque: { LY: 84087, Actual: 95814, Variacion: 11728, VariacionP: 0.139 } },
        { cliente: 'SINERGIA MEDICA', nombre: 'SERVICIOS ESPECIALIZADOS PARA EL DESARROLLO MEDICO SA DE CV', pacientes: { LY: 71, Actual: 282, Variacion: 211, VariacionP: 2.972 }, facturacion: { LY: 7587, Actual: 27748, Variacion: 20162, VariacionP: 2.657 }, cheque: { LY: 112484, Actual: 98405, Variacion: -14079, VariacionP: -0.125 } },
        { cliente: 'MITY NEW YORK LIFE', nombre: 'SEGUROS MONTERREY NEW YORK LIFE', pacientes: { LY: 133, Actual: 129, Variacion: -4, VariacionP: -0.030 }, facturacion: { LY: 9256, Actual: 13756, Variacion: 4500, VariacionP: 0.486 }, cheque: { LY: 73909, Actual: 106636, Variacion: 32727, VariacionP: 0.443 } },
        { cliente: 'MAPFRE', nombre: 'MAPFRE MEXICO', pacientes: { LY: 93, Actual: 85, Variacion: -8, VariacionP: -0.086 }, facturacion: { LY: 8044, Actual: 12521, Variacion: 4477, VariacionP: 0.557 }, cheque: { LY: 86497, Actual: 145067, Variacion: 58570, VariacionP: 0.677 } },
        { cliente: 'INBURSA', nombre: 'SEGUROS INBURSA S.A. GRUPO FINANCIERO INBURSA', pacientes: { LY: 87, Actual: 71, Variacion: -16, VariacionP: -0.184 }, facturacion: { LY: 7670, Actual: 5339, Variacion: -2331, VariacionP: -0.304 }, cheque: { LY: 91611, Actual: 75192, Variacion: -16419, VariacionP: -0.179 } },
        { cliente: 'ALLIANZ', nombre: 'ALLIANZ MEXICO S.A. CIA. DE SEGUROS', pacientes: { LY: 51, Actual: 44, Variacion: -7, VariacionP: -0.137 }, facturacion: { LY: 4238, Actual: 4493, Variacion: 255, VariacionP: 0.060 }, cheque: { LY: 83105, Actual: 102116, Variacion: 19011, VariacionP: 0.229 } },
        { cliente: 'ZURICH', nombre: 'ZURICH ASEGURADORA MEXICANA', pacientes: { LY: 24, Actual: 42, Variacion: 18, VariacionP: 0.750 }, facturacion: { LY: 2656, Actual: 3770, Variacion: 1114, VariacionP: 0.419 }, cheque: { LY: 102799, Actual: 76653, Variacion: -26146, VariacionP: -0.254 } },
        { cliente: 'OTROS (PARTICULAR)', nombre: 'PARTICULAR', pacientes: { LY: 50, Actual: 24, Variacion: -26, VariacionP: -0.520 }, facturacion: { LY: 1272, Actual: 880, Variacion: -392, VariacionP: -0.308 }, cheque: { LY: 25439, Actual: 36651, Variacion: 11212, VariacionP: 0.441 } },
        { cliente: 'BUPA', nombre: 'SEGUROS BUPA', pacientes: { LY: 32, Actual: 42, Variacion: 10, VariacionP: 0.313 }, facturacion: { LY: 3312, Actual: 3547, Variacion: 235, VariacionP: 0.071 }, cheque: { LY: 103503, Actual: 84449, Variacion: -19054, VariacionP: -0.184 } },
        { cliente: 'SURAI', nombre: 'BUPA MEXICOS COMPAÑIA DE SEGUROS S.A. DE C.V.', pacientes: { LY: 16, Actual: 21, Variacion: 5, VariacionP: 0.313 }, facturacion: { LY: 611, Actual: 1430, Variacion: 819, VariacionP: 1.342 }, cheque: { LY: 38181, Actual: 68110, Variacion: 29929, VariacionP: 0.784 } },
        { cliente: 'GENERAL DE SEGUROS', nombre: 'GENERAL DE SEGUROS', pacientes: { LY: 4, Actual: 20, Variacion: 16, VariacionP: 4.000 }, facturacion: { LY: 272, Actual: 1250, Variacion: 978, VariacionP: 3.596 }, cheque: { LY: 68109, Actual: 121294, Variacion: 53185, VariacionP: 0.781 } },
        { cliente: 'PREVEM', nombre: 'PREVEM SEGUROS SA DE CV', pacientes: { LY: 39, Actual: 19, Variacion: -20, VariacionP: -0.513 }, facturacion: { LY: 2369, Actual: 2238, Variacion: -131, VariacionP: -0.055 }, cheque: { LY: 60742, Actual: 117803, Variacion: 57061, VariacionP: 0.939 } },
        { cliente: 'PLAN SEGURO', nombre: 'PLAN SEGURO S.A. DE C.V. COMPAÑÍA', pacientes: { LY: 34, Actual: 12, Variacion: -22, VariacionP: -0.647 }, facturacion: { LY: 3004, Actual: 1107, Variacion: -1897, VariacionP: -0.632 }, cheque: { LY: 88360, Actual: 92240, Variacion: 3880, VariacionP: 0.044 } },
        { cliente: 'VE POR MAS', nombre: 'VE POR MAS', pacientes: { LY: 6, Actual: 12, Variacion: 6, VariacionP: 1.000 }, facturacion: { LY: 1115, Actual: 381, Variacion: -734, VariacionP: -0.658 }, cheque: { LY: 63738, Actual: 35555, Variacion: -28183, VariacionP: -0.442 } },
        { cliente: 'BBVA', nombre: 'BBVA BANCOMER SEGUROS SALUD S.A. DE C.V. GRUPO FINANCIERO', pacientes: { LY: 0, Actual: 5, Variacion: 5, VariacionP: null }, facturacion: { LY: 0, Actual: 446, Variacion: 446, VariacionP: null }, cheque: { LY: 0, Actual: 95189, Variacion: null, VariacionP: null } },
        { cliente: 'AXA (INSERCOM)', nombre: 'REPRESENTACIONES INSERCOM', pacientes: { LY: 24, Actual: 4, Variacion: -20, VariacionP: -0.833 }, facturacion: { LY: 4993, Actual: 260, Variacion: -4732, VariacionP: -0.948 }, cheque: { LY: 208021, Actual: 65142, Variacion: -142879, VariacionP: -0.687 } },
        { cliente: 'AXA (SEGUROS)', nombre: 'AXA SEGUROS', pacientes: { LY: 0, Actual: 2, Variacion: 2, VariacionP: null }, facturacion: { LY: 0, Actual: 288, Variacion: 288, VariacionP: null }, cheque: { LY: 0, Actual: 144006, Variacion: null, VariacionP: null } },
        { cliente: 'OTROS (ASESORIA Y GESTION)', nombre: 'ASESORIA Y GESTION HOSPITALARIA PRO', pacientes: { LY: 23, Actual: 2, Variacion: -21, VariacionP: -0.913 }, facturacion: { LY: 1683, Actual: 178, Variacion: -1505, VariacionP: -0.894 }, cheque: { LY: 73184, Actual: 89090, Variacion: 15906, VariacionP: 0.217 } },
        { cliente: 'OTROS (LA LATINOAMERICANA)', nombre: 'LA LATINOAMERICANA SEGUROS S.A.', pacientes: { LY: 2, Actual: 2, Variacion: 0, VariacionP: 0.000 }, facturacion: { LY: 62, Actual: 76, Variacion: 13, VariacionP: 0.215 }, cheque: { LY: 30747, Actual: 37957, Variacion: 7210, VariacionP: 0.234 } },
        { cliente: 'OTROS (PROSERIOHEALTH)', nombre: 'SERVICIOS PROSERIOHEALTH', pacientes: { LY: 0, Actual: 2, Variacion: 2, VariacionP: null }, facturacion: { LY: 0, Actual: 53, Variacion: 53, VariacionP: null }, cheque: { LY: 0, Actual: 26371, Variacion: null, VariacionP: null } },
        { cliente: 'OTROS (UNAM)', nombre: 'UNIVERSIDAD NACIONAL AUTONOMA DE MEXICO', pacientes: { LY: 1, Actual: 2, Variacion: 1, VariacionP: 1.000 }, facturacion: { LY: 24, Actual: 232, Variacion: 207, VariacionP: 8.452 }, cheque: { LY: 24423, Actual: 115836, Variacion: 91413, VariacionP: 3.743 } },
        { cliente: 'INBURSA (GRUPO)', nombre: 'SEGUROS INBURSA S.A. GRUPO', pacientes: { LY: 1, Actual: 1, Variacion: 0, VariacionP: 0.000 }, facturacion: { LY: 127, Actual: 236, Variacion: 109, VariacionP: 0.856 }, cheque: { LY: 127262, Actual: 236226, Variacion: 108964, VariacionP: 0.856 } },
        { cliente: 'OTROS (FONDO)', nombre: 'FONDO COMPLEMENTARIO DE', pacientes: { LY: 0, Actual: 1, Variacion: 1, VariacionP: null }, facturacion: { LY: 0, Actual: 2, Variacion: 2, VariacionP: null }, cheque: { LY: 0, Actual: 2275, Variacion: null, VariacionP: null } },
        { cliente: 'OTROS (MERCH)', nombre: 'MERCH MARKETING Y PUBLICIDAD', pacientes: { LY: 0, Actual: 1, Variacion: 1, VariacionP: null }, facturacion: { LY: 0, Actual: 112, Variacion: 112, VariacionP: null }, cheque: { LY: 0, Actual: 111846, Variacion: null, VariacionP: null } },
        { cliente: 'OTROS (RICARDO RAMON)', nombre: 'RICARDO RAMON RESENDEZ COELLO', pacientes: { LY: 0, Actual: 1, Variacion: 1, VariacionP: null }, facturacion: { LY: 0, Actual: 22, Variacion: 22, VariacionP: null }, cheque: { LY: 0, Actual: 21638, Variacion: null, VariacionP: null } },
        { cliente: 'GENERAL DE SALUD', nombre: 'GENERAL DE SALUD COMPAÑIA DE SEGURO', pacientes: { LY: 2, Actual: 2, Variacion: 0, VariacionP: 0.000 }, facturacion: { LY: 229, Actual: 0, Variacion: -229, VariacionP: -1.000 }, cheque: { LY: 114735, Actual: 0, Variacion: -114735, VariacionP: -1.000 } },
        { cliente: 'OTROS (PROSALUD)', nombre: 'ASESORIA Y GESTION HOSPITALARIA PROSALUD S.A. DE C.V.', pacientes: { LY: 2, Actual: 0, Variacion: -2, VariacionP: -1.000 }, facturacion: { LY: 184, Actual: 0, Variacion: -184, VariacionP: -1.000 }, cheque: { LY: 92096, Actual: 0, Variacion: -92096, VariacionP: -1.000 } }
    ],
    especialidadesResumen: [
        { especialidad: 'Cirugía General', pacientes: { LY: 862, Actual: 1183, Variacion: 321, VariacionP: 0.372 }, facturacion: { LY: 67029, Actual: 85536, Variacion: 18508, VariacionP: 0.276 }, cheque: { LY: 77759, Actual: 72305, Variacion: -5455, VariacionP: -0.070 } },
        { especialidad: 'Ortopedia y Traumatología', pacientes: { LY: 709, Actual: 682, Variacion: -27, VariacionP: -0.038 }, facturacion: { LY: 76351, Actual: 75111, Variacion: -1240, VariacionP: -0.016 }, cheque: { LY: 107688, Actual: 110133, Variacion: 2445, VariacionP: 0.023 } },
        { especialidad: 'Ginecología y Obstetricia', pacientes: { LY: 342, Actual: 345, Variacion: 3, VariacionP: 0.009 }, facturacion: { LY: 24596, Actual: 28398, Variacion: 3801, VariacionP: 0.155 }, cheque: { LY: 71910, Actual: 82375, Variacion: 10465, VariacionP: 0.145 } },
        { especialidad: 'Medicina Interna', pacientes: { LY: 221, Actual: 295, Variacion: 74, VariacionP: 0.335 }, facturacion: { LY: 14044, Actual: 25601, Variacion: 11556, VariacionP: 0.823 }, cheque: { LY: 63549, Actual: 86782, Variacion: 23233, VariacionP: 0.366 } },
        { especialidad: 'Otorrinolaringología', pacientes: { LY: 349, Actual: 243, Variacion: -106, VariacionP: -0.304 }, facturacion: { LY: 27066, Actual: 19350, Variacion: -7715, VariacionP: -0.285 }, cheque: { LY: 77553, Actual: 79632, Variacion: 2079, VariacionP: 0.027 } },
        { especialidad: 'Urología', pacientes: { LY: 211, Actual: 190, Variacion: -21, VariacionP: -0.100 }, facturacion: { LY: 20686, Actual: 16308, Variacion: -4378, VariacionP: -0.212 }, cheque: { LY: 97943, Actual: 85833, Variacion: -12110, VariacionP: -0.124 } },
        { especialidad: 'Cirugía Neurológica', pacientes: { LY: 22, Actual: 188, Variacion: 166, VariacionP: 7.545 }, facturacion: { LY: 433, Actual: 13045, Variacion: 12612, VariacionP: 29.119 }, cheque: { LY: 19704, Actual: 69497, Variacion: 50055, VariacionP: 2.575 } },
        { especialidad: 'Pediatría', pacientes: { LY: 98, Actual: 82, Variacion: -16, VariacionP: -0.163 }, facturacion: { LY: 4969, Actual: 4260, Variacion: -709, VariacionP: -0.143 }, cheque: { LY: 50708, Actual: 51954, Variacion: 1246, VariacionP: 0.025 } },
        { especialidad: 'Infectología', pacientes: { LY: 81, Actual: 82, Variacion: 1, VariacionP: 0.012 }, facturacion: { LY: 4473, Actual: 3771, Variacion: -702, VariacionP: -0.157 }, cheque: { LY: 55216, Actual: 45983, Variacion: -9233, VariacionP: -0.167 } },
        { especialidad: 'Oncología', pacientes: { LY: 98, Actual: 74, Variacion: -24, VariacionP: -0.245 }, facturacion: { LY: 5624, Actual: 7435, Variacion: 1811, VariacionP: 0.322 }, cheque: { LY: 57384, Actual: 100467, Variacion: 43083, VariacionP: 0.751 } },
        { especialidad: 'Cirugía Oncológica', pacientes: { LY: 22, Actual: 55, Variacion: 33, VariacionP: 1.500 }, facturacion: { LY: 3253, Actual: 11187, Variacion: 7934, VariacionP: 2.440 }, cheque: { LY: 147874, Actual: 203401, Variacion: 55527, VariacionP: 0.376 } },
        { especialidad: 'Nefrología', pacientes: { LY: 57, Actual: 52, Variacion: -5, VariacionP: -0.088 }, facturacion: { LY: 3312, Actual: 4625, Variacion: 1313, VariacionP: 0.396 }, cheque: { LY: 58108, Actual: 88943, Variacion: 30835, VariacionP: 0.531 } },
        { especialidad: 'Cirugía Vascular', pacientes: { LY: 30, Actual: 48, Variacion: 18, VariacionP: 0.600 }, facturacion: { LY: 3198, Actual: 7807, Variacion: 4609, VariacionP: 1.441 }, cheque: { LY: 106591, Actual: 162641, Variacion: 56050, VariacionP: 0.526 } },
        { especialidad: 'Endocrinología', pacientes: { LY: 57, Actual: 48, Variacion: -9, VariacionP: -0.158 }, facturacion: { LY: 2959, Actual: 3374, Variacion: 415, VariacionP: 0.140 }, cheque: { LY: 51916, Actual: 70301, Variacion: 18385, VariacionP: 0.354 } },
        { especialidad: 'Oncología (Segundo registro)', pacientes: { LY: 54, Actual: 48, Variacion: -6, VariacionP: -0.111 }, facturacion: { LY: 6754, Actual: 7513, Variacion: 759, VariacionP: 0.113 }, cheque: { LY: 125082, Actual: 156637, Variacion: 31555, VariacionP: 0.252 } },
        { especialidad: 'Cardiología y angiología', pacientes: { LY: 73, Actual: 42, Variacion: -31, VariacionP: -0.425 }, facturacion: { LY: 8939, Actual: 10153, Variacion: 1215, VariacionP: 0.136 }, cheque: { LY: 122449, Actual: 241748, Variacion: 119299, VariacionP: 0.974 } },
        { especialidad: 'Gastroenterología', pacientes: { LY: 42, Actual: 42, Variacion: 0, VariacionP: 0.000 }, facturacion: { LY: 1821, Actual: 2975, Variacion: 1154, VariacionP: 0.634 }, cheque: { LY: 43357, Actual: 70833, Variacion: 27475, VariacionP: 0.634 } },
        { especialidad: 'Medicina General', pacientes: { LY: 62, Actual: 23, Variacion: -39, VariacionP: -0.629 }, facturacion: { LY: 3735, Actual: 2931, Variacion: -804, VariacionP: -0.215 }, cheque: { LY: 60235, Actual: 127427, Variacion: 67192, VariacionP: 1.116 } },
        { especialidad: 'Medicina Vascular', pacientes: { LY: 28, Actual: 5, Variacion: -23, VariacionP: -0.821 }, facturacion: { LY: 4942, Actual: 692, Variacion: -4250, VariacionP: -0.860 }, cheque: { LY: 176505, Actual: 138451, Variacion: -38054, VariacionP: -0.216 } },
        { especialidad: 'Cirugía Cardiovascular', pacientes: { LY: 11, Actual: 22, Variacion: 11, VariacionP: 1.000 }, facturacion: { LY: 647, Actual: 1607, Variacion: 959, VariacionP: 1.482 }, cheque: { LY: 58858, Actual: 73030, Variacion: 14172, VariacionP: 0.241 } },
        { especialidad: 'Cirugía Plástica', pacientes: { LY: 19, Actual: 16, Variacion: -3, VariacionP: -0.158 }, facturacion: { LY: 1078, Actual: 2189, Variacion: 1111, VariacionP: 1.031 }, cheque: { LY: 56732, Actual: 136839, Variacion: 80106, VariacionP: 1.412 } },
        { especialidad: 'Hematología', pacientes: { LY: 10, Actual: 18, Variacion: 8, VariacionP: 0.800 }, facturacion: { LY: 3703, Actual: 4059, Variacion: 356, VariacionP: 0.096 }, cheque: { LY: 370315, Actual: 225501, Variacion: -144814, VariacionP: -0.391 } },
        { especialidad: 'Anestesiología', pacientes: { LY: 5, Actual: 8, Variacion: 3, VariacionP: 0.600 }, facturacion: { LY: 245, Actual: 585, Variacion: 339, VariacionP: 1.384 }, cheque: { LY: 49070, Actual: 73104, Variacion: 24034, VariacionP: 0.490 } },
        { especialidad: 'Gastroenterología (Segundo registro)', pacientes: { LY: 5, Actual: 5, Variacion: 0, VariacionP: 0.000 }, facturacion: { LY: 3532, Actual: 205, Variacion: -3327, VariacionP: -0.942 }, cheque: { LY: 706392, Actual: 40914, Variacion: -665478, VariacionP: -0.942 } },
        { especialidad: 'Endoscopía', pacientes: { LY: 4, Actual: 4, Variacion: 0, VariacionP: 0.000 }, facturacion: { LY: 0, Actual: 309, Variacion: 309, VariacionP: null }, cheque: { LY: 0, Actual: 77187, Variacion: null, VariacionP: null } },
        { especialidad: 'Cirugía Maxilofacial', pacientes: { LY: 2, Actual: 4, Variacion: 2, VariacionP: 1.000 }, facturacion: { LY: 131, Actual: 265, Variacion: 134, VariacionP: 1.026 }, cheque: { LY: 65509, Actual: 66277, Variacion: 768, VariacionP: 0.012 } },
        { especialidad: 'Cirugía Cabeza y Cuello', pacientes: { LY: 1, Actual: 1, Variacion: 0, VariacionP: 0.000 }, facturacion: { LY: 0, Actual: 20, Variacion: 20, VariacionP: null }, cheque: { LY: 0, Actual: 20360, Variacion: null, VariacionP: null } },
        { especialidad: 'Otorrinolaringología (Segundo registro)', pacientes: { LY: 1, Actual: 1, Variacion: 0, VariacionP: 0.000 }, facturacion: { LY: 91, Actual: 91, Variacion: 0, VariacionP: 0.000 }, cheque: { LY: 90816, Actual: 90816, Variacion: 0, VariacionP: 0.000 } },
        { especialidad: 'Medicina Crítica', pacientes: { LY: 13, Actual: 1, Variacion: -12, VariacionP: -0.923 }, facturacion: { LY: 519, Actual: 55, Variacion: -464, VariacionP: -0.895 }, cheque: { LY: 39934, Actual: 54727, Variacion: 14793, VariacionP: 0.370 } },
        { especialidad: 'Medicina Nuclear', pacientes: { LY: 1, Actual: 1, Variacion: 0, VariacionP: 0.000 }, facturacion: { LY: 6, Actual: 6, Variacion: 0, VariacionP: 0.000 }, cheque: { LY: 5981, Actual: 5922, Variacion: -59, VariacionP: -0.010 } }
    ],
    medicosResumen: [
        { medico: 'EVERARDO ANTONIO BARRAGAN ROMERO', especialidad: 'Ginecología y Obstetricia', pacientes: { Actual: 136 }, facturacion: { Actual: 10634 }, cheque: { Actual: 78190 } },
        { medico: 'ANTONIO TORRES PEREZ', especialidad: 'Ginecología y Obstetricia', pacientes: { Actual: 100 }, facturacion: { Actual: 6587 }, cheque: { Actual: 65866 } },
        { medico: 'ALBERTO CARLOS CERVANTES ORDOÑEZ', especialidad: 'Ortopedia y Traumatología', pacientes: { Actual: 88 }, facturacion: { Actual: 13054 }, cheque: { Actual: 148337 } },
        { medico: 'MARCELO ORELLANA CHAVARRIA', especialidad: 'Ortopedia y Traumatología', pacientes: { Actual: 83 }, facturacion: { Actual: 6676 }, cheque: { Actual: 80458 } },
        { medico: 'JORGE ENRIQUE GARCIA RENTERIA', especialidad: 'Especialidad', pacientes: { Actual: 79 }, facturacion: { Actual: 6534 }, cheque: { Actual: 82705 } },
        { medico: 'RICARDO ALEMAN CONTRERAS', especialidad: 'Medicina Interna', pacientes: { Actual: 78 }, facturacion: { Actual: 5375 }, cheque: { Actual: 68916 } },
        { medico: 'ANDRES DE JESUS SOSA LOPEZ', especialidad: 'Cirugía General', pacientes: { Actual: 72 }, facturacion: { Actual: 2936 }, cheque: { Actual: 40776 } },
        { medico: 'JOSE ANTONIO FERNANDEZ GARRIDO', especialidad: 'Medicina Interna', pacientes: { Actual: 71 }, facturacion: { Actual: 7027 }, cheque: { Actual: 98971 } },
        { medico: 'ERICK SERVIN TORRES', especialidad: 'Cirugía Pediátrica', pacientes: { Actual: 70 }, facturacion: { Actual: 5091 }, cheque: { Actual: 72726 } },
        { medico: 'IRVING PARADA JUSTO', especialidad: 'Cirugía Pediátrica', pacientes: { Actual: 65 }, facturacion: { Actual: 3536 }, cheque: { Actual: 54401 } },
        { medico: 'ELIA CAROLINA VASQUEZ RAFAEL', especialidad: 'Ortopedia y Traumatología', pacientes: { Actual: 62 }, facturacion: { Actual: 4321 }, cheque: { Actual: 69697 } },
        { medico: 'HECTOR SEBASTIAN VELASCO TORRES', especialidad: 'Cirugía General', pacientes: { Actual: 61 }, facturacion: { Actual: 4600 }, cheque: { Actual: 75406 } },
        { medico: 'MAURICIO ERIK VARGAS CUALTLE', especialidad: 'Cirugía Neurologica', pacientes: { Actual: 59 }, facturacion: { Actual: 3118 }, cheque: { Actual: 52847 } },
        { medico: 'ARTURO GONZALEZ ZUNIGA', especialidad: 'Cirugía General', pacientes: { Actual: 51 }, facturacion: { Actual: 3139 }, cheque: { Actual: 61359 } },
        { medico: 'RICARDO ANTONIO SANCHEZ ARTEAGA', especialidad: 'Cirugía General', pacientes: { Actual: 50 }, facturacion: { Actual: 3372 }, cheque: { Actual: 67436 } },
        { medico: 'JUAN MANUEL CASTAÑEDA MARTINEZ', especialidad: 'Medicina Interna', pacientes: { Actual: 50 }, facturacion: { Actual: 2903 }, cheque: { Actual: 58055 } },
        { medico: 'JORGE HERRERA CARRILLO', especialidad: 'Medicina Interna', pacientes: { Actual: 47 }, facturacion: { Actual: 2285 }, cheque: { Actual: 48574 } },
        { medico: 'NICOLAS FERNANDEZ MEZO', especialidad: 'Pediatría', pacientes: { Actual: 45 }, facturacion: { Actual: 1915 }, cheque: { Actual: 42566 } },
        { medico: 'NESTOR ULISES SANDOVAL MARTINEZ', especialidad: 'Ortopedia y Traumatología', pacientes: { Actual: 42 }, facturacion: { Actual: 5776 }, cheque: { Actual: 137590 } },
        { medico: 'ATZARON KENNN MONTERRUGGIO RETANA', especialidad: 'Infectología', pacientes: { Actual: 39 }, facturacion: { Actual: 2056 }, cheque: { Actual: 52724 } },
        { medico: 'ALLAN ARAIZA CONTRERAS', especialidad: 'Ortopedia y Traumatología', pacientes: { Actual: 39 }, facturacion: { Actual: 3402 }, cheque: { Actual: 87224 } },
        { medico: 'BORIS XAVIER ORTUÑO MUÑUMEL', especialidad: 'Cirugía y Traumatología', pacientes: { Actual: 39 }, facturacion: { Actual: 1991 }, cheque: { Actual: 51055 } },
        { medico: 'HUGO LOPEZ ACEVEDO', especialidad: 'Cirugía General', pacientes: { Actual: 38 }, facturacion: { Actual: 1439 }, cheque: { Actual: 37868 } },
        { medico: 'RUBEN NEBUAY TOBHER', especialidad: 'Urología', pacientes: { Actual: 37 }, facturacion: { Actual: 2235 }, cheque: { Actual: 60411 } },
        { medico: 'ALMA ROSA GARCIA NAVIERA', especialidad: 'Cirugía Neurologica', pacientes: { Actual: 35 }, facturacion: { Actual: 1307 }, cheque: { Actual: 37371 } },
        { medico: 'MARIA DE LOS ANGELES HERRERA RAMIREZ', especialidad: 'Cirugía General', pacientes: { Actual: 33 }, facturacion: { Actual: 1129 }, cheque: { Actual: 33943 } },
        { medico: 'ADRIAN GARCIA GAMA MARTINEZ', especialidad: 'Cirugía General', pacientes: { Actual: 31 }, facturacion: { Actual: 2922 }, cheque: { Actual: 94266 } },
    ],
};

export const fetchKPIsData = async (): Promise<KpisMockResult & { success: boolean, message: string }> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const processedMedicos = MOCK_KPIS_DATA.medicosResumen.map(m => ({
        ...m,
        pacientes: { 
            ...m.pacientes, 
            Variacion: (m.pacientes.Actual || 0) - (m.pacientes.LY || 0), 
            VariacionP: (m.pacientes.LY === 0 || m.pacientes.LY === undefined) ? null : ((m.pacientes.Actual - m.pacientes.LY) / m.pacientes.LY) 
        },
        facturacion: { 
            ...m.facturacion, 
            Variacion: (m.facturacion.Actual || 0) - (m.facturacion.LY || 0), 
            VariacionP: (m.facturacion.LY === 0 || m.facturacion.LY === undefined) ? null : ((m.facturacion.Actual - m.facturacion.LY) / m.facturacion.LY) 
        },
        cheque: { 
            ...m.cheque, 
            Variacion: (m.cheque.Actual || 0) - (m.cheque.LY || 0), 
            VariacionP: (m.cheque.LY === 0 || m.cheque.LY === undefined) ? null : ((m.cheque.Actual - m.cheque.LY) / m.cheque.LY) 
        },
    }));

    return {
        success: true,
        message: 'KPIs fetched successfully',
        ...MOCK_KPIS_DATA,
        medicosResumen: processedMedicos,
    };
};