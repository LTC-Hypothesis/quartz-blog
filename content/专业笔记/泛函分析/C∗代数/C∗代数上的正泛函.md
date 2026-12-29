以下$X$为非零含幺$C^*$代数。

若$X$交换，由[[Gelfand表示定理与连续函数演算#^c122302|Gelfand表示定理]]，$X$与$C(\Delta)$等距$*$同构，其中$\Delta$为$X$的[[弱星拓扑与Gelfand变换#^b121604|极大理想空间]]。当$\dim H\ge2$时，$\mathcal B(H)$不交换。一般的$C^*$代数能否用Hilbert空间上的算子来表示？下面先讨论[[正泛函诱导的GNS表示|GNS表示]]中要用到的正泛函。

# 正泛函

>[!def] 正泛函
>设$\varphi:X\to\mathbb C$为线性泛函，若对任意$x\in X$，
>$$
>x\ge0\Longrightarrow\varphi(x)\ge0
>$$
>则称$\varphi$为$X$上的正泛函。

^c122911

由[[C∗代数中的正元与正算子#^c122319|正元的等价刻画]]，$\varphi$为正泛函当且仅当对任意$x\in X$都有$\varphi(x^*x)\ge0$。

>[!example] $\mathcal B(H)$上的正泛函
>固定$h\in H$，令
>$$
>\varphi_h(T)=\langle Th,h\rangle,\quad T\in\mathcal B(H)
>$$
>若$T\ge0$，则可写成$T=S^*S$，故
>$$
>\varphi_h(T)=\langle S^*Sh,h\rangle=\|Sh\|^2\ge0
>$$
>所以$\varphi_h$为正泛函。由[[有界算子的极分解#^c122902|核的等式]]，$\ker S=\ker(S^*S)=\ker T$。故对$T\ge0$，$\varphi_h(T)=0$当且仅当$Th=0$，但这未必能推出$T=0$。

^c122912

>[!example] $C[0,1]$上的正泛函
>对$f\in C[0,1]$，令
>$$
>\varphi(f)=\int_0^1f(t)\,dt
>$$
>显然$\varphi$为正泛函。这里若$f\ge0$且$\varphi(f)=0$，则由$f$的连续性知$f=0$。否则存在$t_0\in[0,1]$使得$f(t_0)>0$，从而在$t_0$的某个邻域内$f(t)\ge f(t_0)/2$，与积分为$0$矛盾。

^c122913

# Cauchy-Schwarz不等式

>[!proposition] 正泛函保持对合
>若$\varphi$为$X$上的正泛函，则对任意$x\in X$，
>$$
>\varphi(x^*)=\overline{\varphi(x)}
>$$

^c122914

**Proof**

若$x=x^*$，由[[C∗代数中的正元与正算子#^c122312|自伴元的分解]]，可写成$x=u-v$，其中$u,v\ge0$。故$\varphi(x)=\varphi(u)-\varphi(v)\in\mathbb R$。

对一般的$x\in X$，将$x$[[C∗代数的基本性质与谱不变性#^c121604|用两个自伴元表示]]为$x=a+ib$，则
$$
\varphi(x^*)=\varphi(a)-i\varphi(b)=\overline{\varphi(x)}
$$

**QED**

>[!thm] 正泛函的Cauchy-Schwarz不等式
>设$\varphi$为$X$上的正泛函，则对任意$x,y\in X$，
>$$
>|\varphi(y^*x)|^2\le\varphi(y^*y)\varphi(x^*x)
>$$

^c122915

**Proof**

对任意$\lambda\in\mathbb C$，取$z=x+\lambda y$。因$z^*z\ge0$，又由[[#^c122914|上面的命题]]，$\varphi(x^*y)=\overline{\varphi(y^*x)}$，故
$$
\begin{aligned}
0\le\varphi(z^*z)
&=\varphi\big((x^*+\overline\lambda y^*)(x+\lambda y)\big)\\
&=\varphi(x^*x)+|\lambda|^2\varphi(y^*y)\\
&\quad+\overline\lambda\varphi(y^*x)+\lambda\varphi(x^*y)\\
&=\varphi(x^*x)+|\lambda|^2\varphi(y^*y)\\
&\quad+2\operatorname{Re}\big(\overline\lambda\varphi(y^*x)\big)
\end{aligned}
$$
令$\varphi(y^*x)=re^{i\theta}$，$r\ge0$。取$\lambda=te^{i\theta}$，$t\in\mathbb R$，则
$$
\varphi(x^*x)+2rt+t^2\varphi(y^*y)\ge0
$$
若$\varphi(y^*y)>0$，由于上式对任意$t\in\mathbb R$都成立，故判别式
$$
4r^2-4\varphi(x^*x)\varphi(y^*y)\le0
$$
若$\varphi(y^*y)=0$，则$\varphi(x^*x)+2rt\ge0$对任意$t\in\mathbb R$成立，只能有$r=0$。两种情形均有
$$
|\varphi(y^*x)|^2=r^2\le\varphi(x^*x)\varphi(y^*y)
$$

**QED**

等号何时成立？当$\varphi(y^*y)>0$时，等号成立当且仅当上述二次式有重根，即存在$\lambda\in\mathbb C$使得
$$
\varphi(z^*z)=0,\quad z=x+\lambda y
$$
此时未必有$x+\lambda y=0$。当$\varphi(y^*y)=0$时，对任意$x$等号都成立。

# 正泛函与有界线性泛函

>[!proposition] 正泛函一定有界
>若$\varphi$为$X$上的正泛函，则$\varphi\in X^*$，且
>$$
>\|\varphi\|=\varphi(1)
>$$

^c122916

**Proof**

任取$x\in X$使得$\|x\|\le1$。因$x^*x\ge0$且$\|x^*x\|=\|x\|^2\le1$，故
$$
\sigma(x^*x)\subseteq[0,1],\quad
\sigma(1-x^*x)=1-\sigma(x^*x)\subseteq[0,1]
$$
又$1-x^*x$自伴，故$1-x^*x\ge0$。由$\varphi$为正泛函，$\varphi(1)-\varphi(x^*x)\ge0$。

在[[#^c122915|Cauchy-Schwarz不等式]]中取$y=1$，得
$$
|\varphi(x)|^2\le\varphi(1)\varphi(x^*x)\le\varphi(1)^2
$$
因此$\sup\limits_{\|x\|\le1}|\varphi(x)|\le\varphi(1)$，即$\varphi$有界且$\|\varphi\|\le\varphi(1)$。又$\|1\|=1$，取$x=1$即得$\|\varphi\|=\varphi(1)$。

**QED**

>[!proposition] 正泛函的判定
>设$\varphi\in X^*$，若$\|\varphi\|=\varphi(1)$，则$\varphi$为正泛函。

^c122917

**Proof**

若$\varphi=0$，显然成立。否则用$\varphi/\|\varphi\|$代替$\varphi$，不妨设$\|\varphi\|=\varphi(1)=1$。

先证若$x=x^*$，则$\varphi(x)\in\mathbb R$。设$\varphi(x)=\alpha+i\beta$，其中$\alpha,\beta\in\mathbb R$。对任意$t\in\mathbb R$，
$$
\begin{aligned}
\alpha^2+(\beta+t)^2
&=|\varphi(x+it\,1)|^2\le\|x+it\,1\|^2\\
&=\|(x-it\,1)(x+it\,1)\|\\
&=\|x^2+t^2\,1\|\le\|x^2\|+t^2
\end{aligned}
$$
消去$t^2$，得
$$
2\beta t\le\|x^2\|-\alpha^2-\beta^2
$$
右端与$t$无关，而$t$可取任意实数，故$\beta=0$。

再证若$x\ge0$，则$\varphi(x)\ge0$。由齐次性只需考虑$\|x\|\le1$的情形。此时$\sigma(x)\subseteq[0,1]$，故$\sigma(1-x)\subseteq[0,1]$。因$1-x$自伴，由[[C∗代数的基本性质与谱不变性#^c121605|正规元的谱半径]]知
$$
\|1-x\|=r(1-x)\le1
$$
由第一步$\varphi(x)\in\mathbb R$，所以
$$
1-\varphi(x)=\varphi(1-x)\le|\varphi(1-x)|\le\|1-x\|\le1
$$
从而$\varphi(x)\ge0$。

**QED**

# 正泛函的延拓

>[!proposition] 正泛函的保范延拓
>设$A$为非零含幺$C^*$代数，$B$为$A$的$C^*$子代数，且$1_A\in B$。若$\varphi$为$B$上的正泛函，则存在$A$上的正泛函$\Phi$使得
>$$
>\Phi|_B=\varphi,\quad\|\Phi\|=\|\varphi\|
>$$

^c122918

**Proof**

由[[#^c122916|正泛函的有界性]]，$\varphi\in B^*$。由[[Hahn-Banach定理#^h70301|Hahn-Banach定理]]，存在$\Phi\in A^*$使得$\Phi|_B=\varphi$且$\|\Phi\|=\|\varphi\|$。

只需证明$\Phi$为正泛函。由于$1_A\in B$，$A,B$有相同的单位元$1$，故
$$
\Phi(1)=\varphi(1)=\|\varphi\|=\|\Phi\|
$$
由[[#^c122917|正泛函的判定]]即得$\Phi$为正泛函。

**QED**

特别地，取$B=\{\lambda1:\lambda\in\mathbb C\}$，定义$\varphi(\lambda1)=\lambda$。显然$\varphi$为$B$上的正泛函，且$\varphi(1)=1$。将其延拓到$A$上，就得到$A$上的一个非零正泛函。
