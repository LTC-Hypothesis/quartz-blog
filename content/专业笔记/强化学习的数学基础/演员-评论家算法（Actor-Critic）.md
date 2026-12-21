Actor-Critic指的是一种算法结构，融合了策略和值的两类方法，Actor指的是策略更新，Critic指的是价值更新。

>[!note] QAC
>回故[[策略梯度算法#^ee7d8e|策略梯度算法]]
>$$
>\theta_{t+1}=\theta_t+\alpha\nabla_\theta\ln\pi(a_t|s_t,\theta_t)q_\pi(s_t,a_t)
>$$