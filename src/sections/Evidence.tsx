import { Plus } from 'lucide-react'

export function Evidence({ zh }: { zh: boolean }) {
  const metrics = [
    ['≈98%', zh ? '真实测试集的阶数准确率' : 'Order accuracy on real test data', zh ? '用约 500 张实拍图像微调后，在独立的 2,500 张测试图像上评估。' : 'After fine-tuning with about 500 real images, the team evaluated the model on a fixed set of 2,500 test images.'],
    ['≈10 ms', zh ? '每帧推理时间' : 'Inference time per frame', zh ? '在 NVIDIA L40 上，网络一次前向计算即可输出两个估计量。' : 'One pass through the network on an NVIDIA L40 GPU produces both estimates.'],
    ['≈16 nm', zh ? '最强模拟噪声下的位移误差' : 'Displacement error under severe noise', zh ? '模拟混合噪声强度达到最高值时，传统迭代拟合的均方根误差超过 100 纳米。' : 'At the highest simulated noise level, the iterative fitting method exceeded 100 nm root mean square error.'],
  ]
  return (
    <section className="wrap light-section results" id="evidence">
      <div className="section-intro">
        <div>
          <p className="kicker">{zh ? '实验结果' : 'Experimental results'}</p>
          <h2>{zh ? <>记住前几帧，<br/><em>有什么用？</em></> : <>What does the<br/><em>LSTM add?</em></>}</h2>
        </div>
        <div className="body-copy">
          <p>{zh ? <>我们去掉 LSTM，保留两条图像分支，再对比它们判断完整周期数的表现。加入前几帧的统计信息后，阶数分类的验证准确率提高了 <strong>9.2 个百分点</strong>。</> : <>We trained a second version without the LSTM, keeping both image branches. Adding the recent history of the rings improved validation accuracy on the whole-cycle count by <strong>9.2 percentage points.</strong></>}</p>
        </div>
      </div>
      <figure className="ablation">
        <figcaption>{zh ? '阶数分类 · 最终验证准确率' : 'Order classification · Final validation accuracy'}</figcaption>
        {[[zh ? '不含 LSTM' : 'Without LSTM', 88.9], [zh ? '完整 MFN' : 'Full MFN', 98.1]].map(([name, score]) => <div className="bar-row" key={name}><span>{name}</span><div><i style={{width: score+'%'}}/></div><strong>{score}%</strong></div>)}
        <p className="small">{zh ? '论文图 7 · 相同的微调流程，比较是否使用时序分支。' : 'Figure 7 of the paper compares the two models under the same fine-tuning protocol.'}</p>
      </figure>
      <div className="metrics">
        {metrics.map(([value, name, detail]) => <div key={value}><span>{value}</span><h4>{name}</h4><p>{detail}</p></div>)}
      </div>
      <details className="further">
        <summary>{zh ? '实验条件与局限' : 'Experimental conditions and limits'}<Plus size={20}/></summary>
        <div className="network-detail">
          <div><h4>{zh ? '测量范围' : 'Measurement range'}</h4><p>{zh ? '实验主要覆盖 0 至 2 微米。压电陶瓷的电压与位移关系需要标定，标定误差会限制精细位移的准确性。换用其他装置或扩大范围时，需要重新验证。' : 'The study focused on 0–2 μm. The accuracy of the voltage-to-displacement calibration limits fine displacement estimates. Other instruments and larger motions need separate validation.'}</p></div>
          <div><h4>{zh ? '模拟结果' : 'Simulation results'}</h4><p>{zh ? '预训练阶段，模拟验证集上的位移误差为 4.84 ± 0.15 纳米。另一项消融实验中，去掉 MobileViT 后，验证均方误差从 17.8 增至 101.5 平方纳米。' : 'Pretraining yielded 4.84 ± 0.15 nm displacement error on simulated validation data. In a separate ablation, removing MobileViT raised validation mean squared error from 17.8 to 101.5 nm².'}</p></div>
          <div><h4>{zh ? '拟合方法对比' : 'Comparison with fitting'}</h4><p>{zh ? '低噪声下，启发式解析算法（HAA）可达到亚纳米误差。图 5 中的强噪声比较取 η = 40。HAA 在抽样子集上运行，MFN 在全部模拟序列上运行。' : 'At low noise the heuristic analytical algorithm (HAA) can reach sub-nanometer error. The severe-noise comparison uses η = 40 in Figure 5. HAA ran on sampled subsets and MFN on all simulated sequences.'}</p></div>
        </div>
      </details>
    </section>
  )
}
