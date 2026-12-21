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
>b^*(s)\triangleq\frac{\mathbb{E}_{A\sim\pi}\left[\|\nabla_\pi\ln\pi(A|S,\theta_t)\|^2q_\pi(S,A)\right]}{\mathbb{E}_{A\sim\pi}[\|\nabla_\pi\ln\pi(A|S,\theta_t)\|^2]},\forall s\in\mathcal{S} 
>$$

**Proof**

记$\bar{x}\triangleq\mathbb{E}[X]$，若是向量形式，$\text{Var}(X)$是一个矩阵，我们考虑取迹作为优化的目标函数，
$$
\begin{aligned}
\text{tr}[\text{Var}(X)]=&\text{tr}\mathbb{E}[(X-\bar{x})(X-\bar{x})^\top]\\
=&
\end{aligned}
$$

**QED**