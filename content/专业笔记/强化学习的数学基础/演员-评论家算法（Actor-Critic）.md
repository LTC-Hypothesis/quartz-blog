Actor-Critic指的是一种算法结构，融合了策略和值的两类方法，Actor指的是策略更新，Critic指的是价值更新。

>[!note] QAC
>回故[[策略梯度算法#^ee7d8e|策略梯度算法]]
>$$
>\theta_{t+1}=\theta_t+\alpha\nabla_\theta\ln\pi(a_t|s_t,\theta_t)q_\pi(s_t,a_t)
>$$
>现在通过TD算法来对动作值$q_\pi(s_t,a_t)$进行估计，这种方法称为Actor-Critic算法。
>![[Pasted image 20261221144130.png]]

>[!proposition] 基准不变性质
>对于策略梯度算法
>$$
>\mathbb{E}_{S\sim\eta,A\sim\pi}\left[\nabla_\theta\ln\pi(A|S,\theta_t)q_\pi(S,A)\right]=\mathbb{E}_{S\sim\eta,A\sim\pi}\left[\nabla_\theta\ln\pi(A|S,\theta_t)(q_\pi(S,A)-b(S))\right]
>$$
>这表明策略梯度算法，动作值添加或者减去一个关于$S$的标量函数都不会影响梯度。

^5a5b0b

**Proof**

只需要证明$\mathbb{E}_{S\sim\eta,A\sim\pi}\left[\nabla_\theta\ln\pi(A|S,\theta_t)b(S)\right]=0$，直接计算可以得到
$$
\begin{aligned}
\mathbb{E}_{S\sim\eta,A\sim\pi}\left[\nabla_\theta\ln\pi(A|S,\theta_t)b(S)\right]&=\sum_{s\in\mathcal{S}}\eta(s)\sum_{a\in\mathcal{A}}\pi(a|s,\theta_t)\nabla_\theta\ln\pi(a|s,\theta)b(s)\\
&=\sum_{s\in\mathcal{S}}\eta(s)\sum_{a\in\mathcal{A}}\nabla_\theta\pi(a|s,\theta_t) b(s)\\
&=\sum_{s\in\mathcal{S}}\eta(s)b(s)\nabla_\theta\sum_{a\in\mathcal{A}}\pi(a|s,\theta_t)=0
\end{aligned}
$$

**QED**

>[!warning] 基准函数不变性质的作用
>基准函数能够让我们在随机近似计算的时候**减小近似方差**，定义
>$$
>X(S,A)\triangleq\nabla_\theta\ln\pi(A|S,\theta_\theta)[q_\pi(S,A)-b(S)]
>$$
>我们希望方差$\text{Var}(X)$的方差越小越好，这样表明随机样本$x$用来近似$\mathbb{E}[X]$的误差越小估计越准确。但是方差不随着基准函数的变化而变化，因此我们需要设计一个好的基准函数来最小化$\text{Var}(X)$。

>[!proposition] 最优基准函数
>在蒙特卡洛策略梯度和QAC算法中，我们选取的基准函数为$b=0$，但这不是一个最好的，针对策略梯度算法，最优的基准函数为
>$$
>b^*(s)\triangleq\frac{\mathbb{E}_{A\sim\pi}\left[\|\nabla_\pi\ln\pi(A|S,\theta_t)\|^2q_\pi(s,A)\right]}{\mathbb{E}_{A\sim\pi}[\|\nabla_\pi\ln\pi(A|S,\theta_t)\|^2]},\forall s\in\mathcal{S} 
>$$

**Proof**

记$\bar{x}\triangleq\mathbb{E}[X]$，若是向量形式，$\text{Var}(X)$是一个矩阵，我们考虑取迹作为优化的目标函数，
$$
\begin{aligned}
\text{tr}[\text{Var}(X)]=&\text{tr}\mathbb{E}[(X-\bar{x})(X-\bar{x})^\top]\\
=&\mathbb{E}[X^\top X]-\bar{x}^\top \bar{x}
\end{aligned}
$$
将$X$代入上式得到
$$
\mathbb{E}[X^\top X]=\mathbb{E}\left[\|\nabla_\theta\ln\pi(A|S,\theta_t)\|^2(q_\pi(S,A)-b(S))^2\right]
$$
目标函数达到最优的必要条件为$\nabla_b\mathbb{E}[X^\top X]=0$，于是得到
$$
\nabla_b\mathbb{E}[X^\top X]=-2\mathbb{E}\left[\|\nabla_\theta\ln\pi(A|S,\theta_t)\|^2(q_\pi(S,A)-b(S))\right]=0
$$
展开计算得到
$$
b^*(s)=\frac{\mathbb{E}_{A\sim\pi}\left[\|\nabla_\pi\ln\pi(A|S,\theta_t)\|^2q_\pi(s,A)\right]}{\mathbb{E}_{A\sim\pi}[\|\nabla_\pi\ln\pi(A|S,\theta_t)\|^2]}
$$

**QED**

>[!warning] 
>虽然基准函数$b^*$是最优的，但是过于复杂无法直接使用，一般使用相对次优的函数，考虑将权重项$\mathbb{E}_{A\sim\pi}[\|\nabla_\pi\ln\pi(A|S,\theta_t)\|^2]$去掉，从而得到
>$$
>b^\dagger(s)=\mathbb{E}_{A\sim\pi}[q_\pi(s,A)]=v_\pi(s) 
>$$
>这正好就是状态值。

>[!note] 优势演员-评论家算法（A2C）
>该算法在QAC上的基础上加上了基准函数，并且使用TD算法来估计动作值和状态值。取基准函数为$b(s)=v_\pi(s)$，策略梯度算法变为
>$$
>\begin{aligned}
>\theta_{t+1}&=\theta_t+\alpha\mathbb{E}\left[\nabla_\theta\ln\pi(A|S,\theta_t)(q_\pi(S,A)-v_\pi(S))\right]\\
>&:=\theta_t+\alpha\mathbb{E}\left[\nabla_\theta\ln\pi(A|S,\theta_t)\delta_\pi(S,A)\right]
>\end{aligned}
>$$
>我们称$\delta_\pi(S,A)$为优势函数。将上式换成随机梯度，
>$$
>\begin{aligned}
>\theta_{t+1}&=\theta_t+\alpha\mathbb{E}\left[\nabla_\theta\ln\pi(a_t|s_t,\theta_t)(q_\pi(s_t,a_t)-v_t(s_t))\right]\\
>&:=\theta_t+\alpha\mathbb{E}\left[\nabla_\theta\ln\pi(a_t|s_t,\theta_t)\delta_\pi(s_t,a_t)\right]
>\end{aligned}
>$$
>我们使用TD算法来近似$\delta_t(s_t,a_t)$，由于
>$$
>q_\pi(s_t, a_t) - v_\pi(s_t) = \mathbb{E}\left[ R_{t+1} + \gamma v_\pi(S_{t+1}) - v_\pi(S_t) \mid S_t = s_t, A_t = a_t \right]
>$$
>因此
>$$
>\delta_t(s_t,a_t)\approx r_{t+1}+\gamma v_t(s_{t+1})-v_t(s_t)
>$$
>![[Pasted image 20261221154122.png]]

>[!warning] Reinforce、QAC、A2C都是[[TD算法#^dc6189|同策略]]的
>观察真实策略梯度
>$$
>\nabla_\theta J(\theta)=\mathbb{E}_{S\sim\eta,A\sim\pi}\left[\nabla_\theta\ln\pi(A|S,\theta)(q_|pi(S,A)-v_\pi(S))\right]
>$$
>要使用随机梯度来近似真实梯度，必须使用$\pi(\theta)$生成动作样本，所以$\pi(\theta)$既是行为策略也是要改进的目标策略。

>[!def] 重要性采样
>重要性采样是通过某一概率分布得到的样本来估计另一个概率分布的期望值的一种通用技术。
>
>假设：考虑随机变量$X$，一个概率分布为$p_0(X)$，我们的目标是估计$\mathbb{E}_{X\sim p_0}[X]$。假设具有独立同分布样本$\{x_i\}_{i=1}^{n}$。
>1. 样本$\{x_i\}_{i=1}^{n}$是由分布$p_0$产生的，那么平均值$\bar{x}$可以用来近似$\mathbb{E}[X]$。
>2. 若样本$\{x_i\}_{i=1}^{n}$由另一个分布$p_1$产生，那是否能仍然使用这些样本来估计$\mathbb{E}_{X\sim p_0}[X]$？这就需要重要性采样技术。
>
>通过计算注意到
>$$
>\mathbb{E}_{X\sim p_0}[X]=\sum_{x\in\mathcal{X}}p_0(x)x=\sum_{x\in\mathcal{X}}p_1(x)\textcolor{blue}{\frac{p_0(x)}{p_1(x)}x}=\sum_{x\in\mathcal{X}}p_1(x)\textcolor{blue}{f(x)}=\mathbb{E}_{X\sim p_1}[f(X)]
>$$
>从而可以使用平均值$\bar{f}$来近似
>$$
>\mathbb{E}_{X\sim p_1}[f(X)]\approx\bar{f}:=\frac{1}{n}\sum_{i=1}^{n}f(x_i)=\frac{1}{n}\sum_{i=1}^{n}\frac{p_0(x_i)}{p_1(x_i)}x_i
>$$
>我们将$\frac{p_0(x_i)}{p_1(x_i)}$称为重要性权重，若重要性权重大于1，则意味着样本$x_i$在分布$p_0$下更频繁地被采样到，在分布$p_1$下更少地被采样到。

>[!question] 为什么不直接使用分布$p_0$计算期望
>直接计算需要$p_0(x)$表达式或者赋值，但是当$p_0$为神经网络时，我们难以获得$p_0$的解析表达式或者赋值。

>[!thm] 异策略策略梯度定理
>我们现在使用$\beta$作为行为策略来产生经验样本，我们的目标是最大化目标函数
>$$
>J(\theta)=\sum_{s\in\mathcal{S}}d_\beta(s)v_\pi(s)=\mathbb{E}_{S\sim d_\beta}[v_\pi(S)]
>$$
>若$\gamma\in(0,1)$，则$J(\theta)$的策略梯度为
>$$
>\nabla_\theta J(\theta)=\mathbb{E}_{S\sim\rho,A\sim\beta}\left[\frac{\pi(A|S,\theta)}{\beta(A|S)}\nabla_\theta\ln\pi(A|S,\theta)q_\pi(S,A)\right]
>$$
>其中$\rho$分布为
>$$
>\rho(s)=\sum_{s'\in\mathcal{S}}d_\beta(s')\mathbb{P}_\pi(s|s'), \ \mathbb{P}_\pi(s|s')=\sum_{k=0}^{\infty}\gamma^k[P_\pi^k]_{s's}=[(I-\gamma P_\pi)^{-1}]_{s's}
>$$

**Proof**

我们直接计算
$$
\begin{aligned}
\nabla_\theta J(\theta)=&\sum_{s\in\mathcal{S}}d_\beta(s)\nabla_\theta v_\pi(s)=\sum_{s\in\mathcal{S}}d_\beta(s)\sum_{s'\in\mathcal{S}}\mathbb{P}_\pi(s'|s)\sum_{a\in\mathcal{A}}\nabla_\theta\pi(a|s',\theta)q_\pi(s',a)\\
=&\sum_{s'\in\mathcal{S}}\sum_{s\in\mathcal{S}}\left(d_\beta(s)\mathbb{P}_\pi(s'|s)\right)\sum_{a\in\mathcal{A}}\nabla_\theta\pi(a|s',\theta)q_\pi(s',a)\\
=&\sum_{s'\in\mathcal{S}}\rho(s')\sum_{a\in\mathcal{A}}\nabla_\theta\pi(a|s',\theta)q_\pi(s',a)=\mathbb{E}_{S\sim\rho}\left[\sum_{a\in\mathcal{A}}\nabla_\theta\pi(a|S,\theta)q_\pi(S,a)\right]\\
\overset{\text{重要性采样}}{=}&\mathbb{E}_{S\sim\rho}\left[\sum_{a\in\mathcal{A}}\beta(a|S)\frac{\pi(a|S,\theta)}{\beta(a|S)}\nabla_\theta\ln\pi(a|S,\theta)q_\pi(S,a)\right]\\
=&\mathbb{E}_{S\sim\rho,A\sim\beta}\left[\frac{\pi(A|S,\theta)}{\beta(A|S)}\nabla_\theta\ln\pi(A|S,\theta)q_\pi(S,A)\right]
\end{aligned}
$$

**QED**

>[!note] 算法描述：基准不变
>对于额外的基准函数$b(s)$，和[[#^5a5b0b|基准不变性质]]证明相同，可以说明
>$$
>\mathbb{E}\left[\frac{\pi(A|S,\theta)}{\beta(A|S)}\nabla_\theta\ln\pi(A|S,\theta)b(S)\right]=0
>$$

>[!note] 算法描述：选取状态值作为基准函数，降低估计方差
>策略梯度为
>$$
>\nabla_\theta J(\theta)=\mathbb{E}_{S\sim\rho,A\sim\beta}\left[\frac{\pi(A|S,\theta)}{\beta(A|S)}\nabla_\theta\ln\pi(A|S,\theta)(q_\pi(S,A)-b(S))\right]
>$$

>[!note] 算法描述：随机梯度算法
>对应的迭代公式为
>$$
>\theta_{t+1}=\theta_{t}+\alpha_\theta\frac{\pi(a_t|s_t,\theta_t)}{\beta(a_t|s_t)}\nabla_\theta\ln\pi(a_t|s_t,\theta_t)(q_t(s_t,a_t)-v(s_t))
>$$
>优势函数部分可以由TD算法近似，即
>$$
>q_t(s_t,a_t)-v(s_t)\approx r_{t+1}+\gamma v_t(s_{t+1})-v_t(s_t):=\delta_t(s_t,a_t)
>$$
>此时算法变为
>$$
>\theta_{t+1}=\theta_{t}+\alpha_\theta\frac{\pi(a_t|s_t,\theta_t)}{\beta(a_t|s_t)}\nabla_\theta\ln\pi(a_t|s_t,\theta_t)\delta_t(s_t,a_t)
>$$
>![[Pasted image 20261224153446.png]]

>[!thm] 确定性策略梯度定理
>前面所有的策略梯度算法都是随机性的，即$\pi(a|s,\theta)>0$。现在我们使用$a=\mu(s,\theta)$表示一个确定性的策略，其中$\mu:\mathcal{S}\to\mathcal{A}$，注意这里和$\pi$的区别：映射$\mu$是给定状态之后输出动作，而$\pi$是输出概率值，我们将$\mu(s,\theta)$简写为$\mu(s)$。
>
>此时$J(\theta)$梯度为
>$$
>\begin{aligned}
>\nabla_\theta J(\theta)&=\sum_{s\in\mathcal{S}}\eta(s)\nabla_\theta\mu(\theta)(\nabla_aq_\mu(s,a))|_{a=\mu(s)}\\
>&=\mathbb{E}_{S\sim\eta}[\nabla_\theta\mu(s)(\nabla_aq_\mu(S,a))|_{a=\mu(S)}]
>\end{aligned}
>$$

>[!def] 目标函数1：平均状态值
>平均状态值：
>$$
>J(\theta)=\mathbb{E}[v_\mu(s)]=\sum_{s\in\mathcal{S}}d_0(s)v_\mu(s)
>$$
>$d_0$是状态的分布，一般我们假设$d_0$和$\mu(s)$独立。$d_0$可以选择$d_0(s_0)=1,d(s\ne s_0)=0$，也可以选择给定行为策略的分布。

>[!lemma] 平均状态值$v_\mu(s)$的梯度
>当$\gamma\in(0,1)$，对于任意的$s\in\mathcal{S}$有
>$$
>\nabla_\theta v_\mu(s)=\sum_{s'\in\mathcal{S}}\mathbb{P}_\mu(s'|s)\nabla_\theta\mu(s')(\nabla_a q_\mu(s',a))|_{a=\mu(s)}
>$$
>其中
>$$
>\mathbb{P}_\pi(s'|s)=\sum_{k=0}^{\infty}\gamma^k[P_\mu^k]_{ss'}=[(I-\gamma P_\pi)^{-1}]_{ss'}
>$$
>这是在策略$\mu$下从状态$s$转移到$s'$的折扣总概率。

>[!thm] 有折扣下的确定性策略梯度定理
>当$\gamma\in(0,1)$，则$J(\theta)$的梯度为
>$$
>\begin{aligned}
>\nabla_\theta J(\theta)&=\sum_{s\in\mathcal{S}}\rho_\mu(s)\nabla_\theta\mu(s)(\nabla_a q_\mu(s,a))|_{a=\mu(s)}\\
>&=\mathbb{E}_{S\sim\rho_\mu}\left[\nabla_\theta\mu(s)(\nabla_a q_\mu(S,a))|_{a=\mu(S)}\right]
>\end{aligned}
>$$
>这里状态分布$\rho_\mu$是
>$$
>\rho_\mu(s)=\sum_{s'\in\mathcal{S}}d_0(s')\mathbb{P}_\mu(s|s')
>$$
>其中
>$$
>\mathbb{P}_\mu(s|s')=\sum_{k=0}^{\infty}\gamma^k[P_\mu^k]_{s's}=[(I-\gamma P_\mu)^{-1}]_{s's}
>$$
>是在策略$\mu$下从$s'$转移到$s$。

>[!def] 目标函数2：平均奖励值
>平均奖励值：
>$$
>J(\theta)=\bar{r}_\mu=\sum_{s\in\mathcal{S}}d_\mu(s)r_\mu(s)=\mathbb{E}_{S\sim d_\mu}[r_\mu(S)]
>$$
>其中
>$$
>r_\mu(s)=\mathbb{E}[R|s,a=\mu(s)]=\sum_{r}rp(r|s,a=\mu(s))
>$$

>[!thm] 无折扣下的平均奖励值策略梯度定理
>无折扣的情况下，$J(\theta)$的梯度为
>$$
>\begin{aligned}
>\nabla_\theta J(\theta)&=\sum_{s\in\mathcal{S}}d_\mu(s)\nabla_\theta\mu(s)(\nabla_a q_\mu(s,a))|_{a=\mu(s)}\\
>&=\mathbb{E}_{S\sim d_\mu}[\nabla_\theta\mu(s)(\nabla_a q_\mu(S,a))|_{a=\mu(S)}]
>\end{aligned}
>$$
>其中$d_\mu$为策略$\mu$下的平稳分布。

>[!note] 算法描述
>我们使用梯度上升算法来研究目标函数$J(\theta)$，
>$$
>\theta_{t+1}=\theta_t+\alpha_\theta\mathbb{E}_{S\sim\eta}[\nabla_\theta\mu(S)(\nabla_a q_\mu(S,a))|_{a=\mu(S)}]
>$$
>对应的梯度上升算法为
>$$
>\theta_{t+1}=\theta_t+\alpha_\theta\mathbb{E}_{S\sim\eta}[\nabla_\theta\mu(s_t)(\nabla_a q_\mu(s_t,a))|_{a=\mu(s_t)}]
>$$
>![[Pasted image 20261228094759.png]]

>[!warning] 
>(1)该算法是异策略的，行为策略为$\beta$和目标策略$\mu$不同
>(2)函数$q(s,a,w)$通常选择神经网络来表示。
>(3)行为策略$\beta$可以是任何探索性的策略。

