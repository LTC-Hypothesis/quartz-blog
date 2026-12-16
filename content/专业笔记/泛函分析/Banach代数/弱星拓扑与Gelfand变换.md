设$X$为非零含幺交换复Banach代数，$\|1\|=1$。由[[交换Banach代数的极大理想与可乘泛函#^b120913|极大理想与可乘泛函的对应]]，记$X$的极大理想空间为$\Delta=\Delta(X)$，则
$$
\sigma_X(x)=\{\varphi(x):\varphi\in\Delta\}
$$

特别地，若$X=C[0,1]$，则$\Delta$中的元素恰为[[交换Banach代数的极大理想与可乘泛函#^b120914|点值泛函]]。于是有一一对应
$$
[0,1]\to\Delta,\quad t\mapsto\delta_t,\quad\delta_t(f)=f(t)
$$
对任意$f\in C[0,1]$，$\sigma(f)=f([0,1])$。现在要在$\Delta$上给出一个拓扑，使得上面的一一对应为同胚。

# 弱星拓扑

暂设$X$为赋范线性空间，$f_n,f_0\in X^*$。按对偶范数的定义，$f_n\to f_0$是指
$$
\|f_n-f_0\|=\sup_{\|x\|\le1}|f_n(x)-f_0(x)|\to0
$$
若只要求对每个固定的$x\in X$都有$f_n(x)\to f_0(x)$，就得到弱星收敛，记为$f_n\xrightarrow{w^*}f_0$。由
$$
|f_n(x)-f_0(x)|\le\|f_n-f_0\|\|x\|
$$
知范数收敛必弱星收敛，反之不一定成立。

>[!example] 弱星收敛但不依范数收敛
>设$\{e_n\}_{n=1}^\infty$为Hilbert空间$H$中的规范正交列，令
>$$
>f_n(x)=\langle x,e_n\rangle,\quad x\in H
>$$
>则$f_n\xrightarrow{w^*}0$，但$\|f_n\|=1$。

**Proof**

对每个固定的$x\in H$，由[[Hilbert空间上的基#^57b6c6|Bessel不等式]]，
$$
\sum_{n=1}^{\infty}|f_n(x)|^2
=\sum_{n=1}^{\infty}|\langle x,e_n\rangle|^2\le\|x\|^2
$$
故$f_n(x)\to0$。另一方面，$|f_n(x)|\le\|x\|$，而$f_n(e_n)=1$，故$\|f_n\|=1$。

**QED**

>[!def] 弱星邻域与弱星拓扑
>给定$f_0\in X^*$，取有限个$x_1,\cdots,x_N\in X$及$\delta>0$，称
>$$
>U(f_0;x_1,\cdots,x_N;\delta)
>=\{f\in X^*:|f(x_j)-f_0(x_j)|<\delta,\ 1\le j\le N\}
>$$
>为$f_0$的一个弱星基本邻域。设$U\subseteq X^*$，若对每个$f_0\in U$，都存在$f_0$的一个弱星基本邻域包含于$U$，则称$U$为弱星开集。全体弱星开集构成的拓扑称为弱星拓扑，记为$w^*$。

^b121601

回顾度量空间中开球是开集的证明。若$y\in B(x_0,\delta)$，则取$\eta=\delta-d(x_0,y)>0$，由三角不等式有$B(y,\eta)\subseteq B(x_0,\delta)$。

同样，若$f\in U(f_0;x_1,\cdots,x_N;\delta)$，取
$$
\eta=\min_{1\le j\le N}\{\delta-|f(x_j)-f_0(x_j)|\}>0
$$
则对任意$g\in U(f;x_1,\cdots,x_N;\eta)$，有
$$
|g(x_j)-f_0(x_j)|
\le |g(x_j)-f(x_j)|+|f(x_j)-f_0(x_j)|<\delta
$$
所以$U(f;x_1,\cdots,x_N;\eta)\subseteq U(f_0;x_1,\cdots,x_N;\delta)$，即弱星基本邻域本身也是弱星开集。

只取$x_1,x_2$时，在两个复平面上分别画出$f(x_1),f(x_2)$的取值范围。两个小圆盘的半径同取$\eta$，便可同时满足这两个条件。

![[弱星基本邻域中的两个取值.svg|670]]

这里取有限个$x_j$是为了使上面的最小值仍大于$0$。任意个弱星开集的并显然是开集，有限个弱星开集取交时，只需把各自所取的$x_j$放在一起，再取各个$\delta$的最小值。

>[!proposition] 弱星收敛的刻画
>在上述拓扑下，
>$$
>f_n\xrightarrow{w^*}f_0\ \Longleftrightarrow\
>f_n(x)\to f_0(x),\quad\forall x\in X
>$$

^b121602

**Proof**

若$f_n\xrightarrow{w^*}f_0$，对任意$x\in X,\delta>0$，取只含一个条件的邻域$U(f_0;x;\delta)$。当$n$充分大时，$f_n$属于该邻域，即$|f_n(x)-f_0(x)|<\delta$。

反之，给定$f_0$的基本邻域$U(f_0;x_1,\cdots,x_N;\delta)$。对每个$j$，存在$n_j$，当$n\ge n_j$时有$|f_n(x_j)-f_0(x_j)|<\delta$。取$n_0=\max_{1\le j\le N}n_j$，则当$n\ge n_0$时，上面$N$个不等式同时成立，故$f_n\xrightarrow{w^*}f_0$。

**QED**

特别地，对固定的$x\in X$，映射$f\mapsto f(x)$关于弱星拓扑连续。若$f\ne g$，则存在$x\in X$使得$f(x)\ne g(x)$，在$\mathbb C$中取两个不交的开圆盘分别包含这两个值，取原像即得$f,g$的不交开邻域。因此弱星拓扑为[[简明拓扑学#分离公理|Hausdorff拓扑]]。

## 对偶空间闭单位球的弱星紧性

有限维赋范线性空间的闭单位球是紧的。若$\dim X=\infty$，则$\dim X^*=\infty$，$X$与$X^*$的闭单位球在各自的范数拓扑下都不紧。

>[!thm] Banach-Alaoglu定理
>设$X$为赋范线性空间，则$X^*$中的闭单位球
>$$
>B_{X^*}=\{f\in X^*:\|f\|\le1\}
>$$
>在弱星拓扑下是紧的。

^b121603

这里的[[简明拓扑学#紧致性|紧性]]是指任意开覆盖都有有限子覆盖。一般拓扑空间中，紧性与列紧性未必等价。

>[!thm] 闭单位球上弱星拓扑的可度量化
>若$X$可分，则$B_{X^*}$上的弱星拓扑可度量化。此时对任意$\{f_n\}\subseteq B_{X^*}$，存在子列$\{f_{n_k}\}$及$f_0\in B_{X^*}$，使得$f_{n_k}\xrightarrow{w^*}f_0$。

# 极大理想空间

以下仍设$X$为非零含幺交换复Banach代数，$\|1\|=1$，在$\Delta$上取$X^*$的弱星拓扑所诱导的子空间拓扑。

>[!thm] 极大理想空间的紧性
>$\Delta$为紧Hausdorff空间。

^b121604

**Proof**

由[[交换Banach代数的极大理想与可乘泛函#^b120912|可乘泛函的连续性]]，$\varphi\in\Delta$时有$\|\varphi\|=1$，故$\Delta\subseteq B_{X^*}$。由[[#^b121603|Banach-Alaoglu定理]]，只需证明$\Delta$在$B_{X^*}$中为弱星闭集。

若$\varphi_n\in\Delta$且$\varphi_n\xrightarrow{w^*}\varphi$，则$\varphi(1)=1$，又
$$
\varphi(xy)=\lim_{n\to\infty}\varphi_n(xy)
=\lim_{n\to\infty}\varphi_n(x)\varphi_n(y)
=\varphi(x)\varphi(y)
$$
这里$\varphi(1)=1$保证了极限泛函非零。

一般情形下，直接把上述条件写成
$$
\begin{aligned}
\Delta={}&\{\varphi\in B_{X^*}:\varphi(1)=1\}\\
&\cap\bigcap_{x,y\in X}
\{\varphi\in B_{X^*}:\varphi(xy)-\varphi(x)\varphi(y)=0\}
\end{aligned}
$$
对每个固定的$x,y$，映射$\varphi\mapsto\varphi(xy)-\varphi(x)\varphi(y)$弱星连续，故右端为闭集的交，$\Delta$为弱星闭集。

**QED**

## 一个元素生成的闭子代数

>[!thm] 极大理想空间与生成元的谱
>设$x\in X$，若
>$$
>X=\overline{\{p(x):p\in\mathbb C[z]\}}^{\,\|\cdot\|}
>$$
>则映射
>$$
>T:\Delta\to\sigma_X(x),\quad T(\varphi)=\varphi(x)
>$$
>为同胚，其中$\sigma_X(x)$取复平面中的通常拓扑。

^b121605

**Proof**

由弱星拓扑的定义知$T$连续，由[[交换Banach代数的极大理想与可乘泛函#^b120915|用可乘泛函表示谱]]知$T$为满射。

若$\varphi(x)=\psi(x)$，由可乘性，对任意多项式$p$有
$$
\varphi(p(x))=p(\varphi(x))=p(\psi(x))=\psi(p(x))
$$
又$\varphi,\psi$连续，而所有$p(x)$在$X$中稠密，故$\varphi=\psi$。于是$T$为连续双射。由[[简明拓扑学#^fc4205|紧空间到Hausdorff空间的连续双射为同胚]]即得结论。

也可以直接证明$T^{-1}$连续。设$\varphi_n(x)\to\varphi(x)$，任取$y\in X$。给定$\varepsilon>0$，先取多项式$p$使$\|y-p(x)\|<\varepsilon/3$。固定这个$p$，则$p(\varphi_n(x))\to p(\varphi(x))$。由$\|\varphi_n\|=\|\varphi\|=1$，当$n$充分大时，
$$
\begin{aligned}
|\varphi_n(y)-\varphi(y)|
&\le|\varphi_n(y-p(x))|+|\varphi_n(p(x))-\varphi(p(x))|\\
&\quad+|\varphi(p(x)-y)|\\
&\le 2\|y-p(x)\|+|p(\varphi_n(x))-p(\varphi(x))|\\
&<\frac{2\varepsilon}{3}+\frac{\varepsilon}{3}=\varepsilon
\end{aligned}
$$
故$\varphi_n\xrightarrow{w^*}\varphi$。因$T^{-1}$的定义域$\sigma_X(x)$为度量空间，故$T^{-1}$连续。

**QED**

>[!example] $C[0,1]$的极大理想空间
>取$u(t)=t$。由Weierstrass逼近定理，$C[0,1]$由$1,u$生成，且$\sigma(u)=[0,1]$。此时$T(\delta_t)=\delta_t(u)=t$，故$t\mapsto\delta_t$为$[0,1]$到$\Delta$的同胚。

事实上，若$t_n\to t_0$，则对每个$f\in C[0,1]$，有$\delta_{t_n}(f)=f(t_n)\to f(t_0)=\delta_{t_0}(f)$。反之，若$\delta_{t_n}\xrightarrow{w^*}\delta_{t_0}$，取$f(t)=|t-t_0|$，便得到
$$
|t_n-t_0|=\delta_{t_n}(f)\to\delta_{t_0}(f)=0
$$

# Gelfand变换

>[!def] Gelfand变换
>对每个$x\in X$，定义
>$$
>\widehat x:\Delta\to\mathbb C,\quad\widehat x(\varphi)=\varphi(x)
>$$
>则$\widehat x$为$\Delta$上的连续函数。称映射
>$$
>\Gamma:X\to C(\Delta),\quad x\mapsto\widehat x
>$$
>为Gelfand变换。

^b121606

回顾[[Hahn-Banach定理#^h71003|自然嵌入]]$\rho:X\to X^{**}$，有$\rho(x)(f)=f(x)$，$f\in X^*$。现在只让$f$取遍$\Delta$，即
$$
\widehat x=\rho(x)|_\Delta
$$
对于$C[0,1]$，将$\delta_t$与$t$对应起来，则$\widehat f(\delta_t)=\delta_t(f)=f(t)$。

>[!proposition] Gelfand变换的性质
>$\Gamma$为保单位元的代数同态，且
>$$
>\|\widehat x\|_\infty=r(x)\le\|x\|
>$$

^b121607

**Proof**

由$\varphi$的线性及$\varphi(1)=1$，知$\widehat{\alpha x+\beta y}=\alpha\widehat x+\beta\widehat y$，$\widehat 1=1$。又对任意$\varphi\in\Delta$，
$$
\widehat{xy}(\varphi)=\varphi(xy)=\varphi(x)\varphi(y)
=\widehat x(\varphi)\widehat y(\varphi)
$$
故$\widehat{xy}=\widehat x\widehat y$。由$\Delta$的紧性、$\widehat x(\Delta)=\sigma_X(x)$及[[Banach代数的基本性质与谱#^b112513|谱半径公式]]，
$$
\begin{aligned}
\|\widehat x\|_\infty
&=\max_{\varphi\in\Delta}|\varphi(x)|
=\max_{\lambda\in\sigma_X(x)}|\lambda|\\
&=r(x)=\lim_{n\to\infty}\|x^n\|^{1/n}\le\|x\|
\end{aligned}
$$

**QED**

特别地，当$X$为交换$C^*$代数时，每个$x\in X$都是正规元，由[[C∗代数的基本性质与谱不变性#^c121605|正规元的谱半径]]知$\|\widehat x\|_\infty=\|x\|$。

