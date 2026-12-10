import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowUpRight, CircleOff, Package, PackageCheck, Plus, Shapes } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useAdminData } from '../../contexts/AdminDataContext';
import { EntityCell, PageHeading, StatusBadge } from '../../components/admin/AdminUI';
import { lowStockLimit } from '../../mocks/admin';
import { stockLabels, stockStatus } from '../../utils/admin';
import { formatPrice } from '../../utils/catalog';
import ui from '../../styles/admin/AdminUI.module.css';
import styles from '../../styles/admin/AdminDashboardPage.module.css';

const stockChartColors = { available: '#718471', low: '#b58146', out: '#bc7c75' };
const categoryColors = ['#987b6c', '#b49484', '#d4b5ae', '#8d695a'];

export default function AdminDashboardPage() {
  const { productRows, variantRows, categories } = useAdminData();
  const scope = useRef(null);
  const recent = [...productRows].sort((a, b) => b.release - a.release).slice(0, 4);
  const low = variantRows.filter((variant) => stockStatus(variant.stock) === 'low');
  const alerts = [...low].sort((a, b) => a.stock - b.stock || a.product.name.localeCompare(b.product.name, 'pt-BR')).slice(0, 4);
  const metrics = [
    { label: 'Total de produtos', value: productRows.length, icon: Package, tone: 'neutral', to: '/admin/produtos' },
    { label: 'Produtos ativos', value: productRows.filter(({ active }) => active).length, icon: PackageCheck, tone: 'green', to: '/admin/produtos?status=active' },
    { label: 'Categorias', value: categories.length, icon: Shapes, tone: 'rose', to: '/admin/categorias' },
    { label: 'Estoque baixo', value: low.length, icon: AlertTriangle, tone: 'amber', to: '/admin/estoque?status=low', detail: 'Variações abaixo do limite' },
    { label: 'Indisponíveis', value: productRows.filter(({ stock }) => stock === 0).length, icon: CircleOff, tone: 'red', to: '/admin/produtos?estoque=out', detail: 'Produtos sem unidades' },
  ];
  const categoryData = categories.map(({ id, name }) => ({
    name,
    count: productRows.filter(({ categoryId }) => categoryId === id).length,
  }));
  const stockCounts = { available: 0, low: 0, out: 0 };
  for (const variant of variantRows) stockCounts[stockStatus(variant.stock)]++;
  const stockData = Object.entries(stockCounts).map(([key, value]) => ({
    key, value, name: stockLabels[key], color: stockChartColors[key],
  }));

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-dashboard-enter]', { y: 9, opacity: .65, stagger: .027, duration: .36, clearProps: 'opacity,transform', ease: 'power2.out' });
    });
    return () => motion.revert();
  }, { scope });

  return (
    <div ref={scope}>
      <PageHeading title="Visão geral" description="Acompanhe os produtos, as categorias e o estoque da loja.">
        <Link className={ui.secondary} to="/admin/categorias?novo=1"><Plus size={16} aria-hidden="true" /> Nova categoria</Link>
        <Link className={ui.button} to="/admin/produtos/novo"><Plus size={17} aria-hidden="true" /> Novo produto</Link>
      </PageHeading>

      <section className={styles.metrics} aria-label="Indicadores do catálogo">
        {metrics.map(({ label, value, icon: Icon, tone, to, detail }) => (
          <Link key={label} className={styles.metric} to={to} data-dashboard-enter>
            <div className={styles.metricTop}>
              <span className={styles.metricIcon} data-tone={tone}><Icon size={18} strokeWidth={1.7} aria-hidden="true" /></span>
              <ArrowUpRight className={styles.metricArrow} size={17} strokeWidth={1.6} aria-hidden="true" />
            </div>
            <span className={styles.metricLabel}>{label}</span>
            <strong>{value}</strong>
            {detail && <small>{detail}</small>}
          </Link>
        ))}
      </section>

      <div className={styles.dashboardGrid}>
        <section className={ui.card} aria-labelledby="category-chart-title" data-dashboard-enter>
          <div className={ui.cardHeader}>
            <div>
              <h2 id="category-chart-title">Produtos por categoria</h2>
              <p>Distribuição das peças cadastradas.</p>
            </div>
          </div>
          {categoryData.length > 0 ? (
            <>
              <div className={styles.barChart} style={{ minHeight: Math.max(216, categoryData.length * 35 + 35) }}>
                <ResponsiveContainer width="100%" height="100%" minHeight={Math.max(216, categoryData.length * 35 + 35)}>
                  <BarChart data={categoryData} layout="vertical" margin={{ top: 1, right: 14, bottom: 1, left: 0 }} barSize={17}>
                    <CartesianGrid stroke="#e9dfd6" horizontal={false} strokeDasharray="3 4" />
                    <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#675d55' }} />
                    <YAxis type="category" dataKey="name" interval={0} width={116} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#675d55' }}
                      tickFormatter={(name) => name.length > 17 ? `${name.slice(0, 16)}…` : name} />
                    <Tooltip cursor={{ fill: '#f6efe8' }} />
                    <Bar name="Produtos" dataKey="count" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                      {categoryData.map(({ name }, index) => <Cell key={name} fill={categoryColors[index % categoryColors.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <ul className="sr-only">
                {categoryData.map(({ name, count }) => <li key={name}>{name}, {count} produtos</li>)}
              </ul>
            </>
          ) : <p className={styles.noData}>Cadastre uma categoria para visualizar os dados.</p>}
        </section>

        <section className={ui.card} aria-labelledby="stock-chart-title" data-dashboard-enter>
          <div className={ui.cardHeader}>
            <div>
              <h2 id="stock-chart-title">Situação do estoque</h2>
              <p>Disponibilidade por variação de cor e tamanho.</p>
            </div>
          </div>
          <div className={styles.stockChart}>
            <div className={styles.donut}>
              {variantRows.length > 0 && (
                <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                  <PieChart>
                    <Pie data={stockData} dataKey="value" nameKey="name" innerRadius="69%" outerRadius="94%" paddingAngle={2} stroke="none" isAnimationActive={false}>
                      {stockData.map(({ key, color }) => <Cell key={key} fill={color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
              <span className={styles.donutTotal}><strong>{variantRows.length}</strong><small>variações</small></span>
            </div>
            <ul className={styles.legend}>
              {stockData.map(({ key, name, color, value }) => (
                <li key={key}>
                  <span style={{ backgroundColor: color }} aria-hidden="true" />
                  <span>{name}</span>
                  <strong>{value}</strong>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={ui.card} aria-labelledby="recent-title" data-dashboard-enter>
          <div className={ui.cardHeader}>
            <h2 id="recent-title">Produtos recentes</h2>
            <Link to="/admin/produtos?ordem=recent" className={ui.link}>Ver produtos</Link>
          </div>
          <ul className={styles.dashboardList}>
            {recent.map((product) => (
              <li key={product.id}>
                <Link className={styles.recentLink} to={`/admin/produtos/${product.id}`}>
                  <EntityCell name={product.name} image={product.image} detail={product.category?.name} />
                  <span>{formatPrice(product.salePrice ?? product.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
          {recent.length === 0 && <p className={styles.noData}>Os produtos cadastrados aparecerão aqui.</p>}
        </section>

        <section className={ui.card} aria-labelledby="alerts-title" data-dashboard-enter>
          <div className={ui.cardHeader}>
            <div>
              <h2 id="alerts-title">Alertas de estoque baixo</h2>
              <p>Variações com até {lowStockLimit} unidades disponíveis.</p>
            </div>
            <Link to="/admin/estoque?status=low" className={ui.link}>Ver estoque</Link>
          </div>
          <ul className={styles.dashboardList}>
            {alerts.map((variant) => (
              <li key={variant.id}>
                <Link className={styles.recentLink} to={`/admin/estoque?status=low&q=${encodeURIComponent(variant.sku)}`}>
                  <EntityCell name={variant.product.name} image={variant.product.image} detail={`${variant.color.name} · ${variant.size.name} · ${variant.stock} un.`} />
                  <StatusBadge status="low" />
                </Link>
              </li>
            ))}
          </ul>
          {alerts.length === 0 && <p className={styles.noData}>Nenhuma variação com estoque baixo.</p>}
        </section>
      </div>
    </div>
  );
}
